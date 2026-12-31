---
title: "Writing a Neural Network From Scratch"
date: "2026-12-31"
---

The code for this blog post can be found [here](https://github.com/creeperdays/number_classification).

Writing a neural network from scratch is not new, so I thought I would give it a go in a language I love: C. I kept the design as simple as possible so I could focus on the learning experience. This is not the most accurate neural network out there, but it shows my design choices and the way I worked through the problem.

## Everything is a vector or a matrix

The first decision was to build the smallest set of maths tools I needed. I wrote two simple structs: `vector_f` for a list of floats and `matrix_f` for a grid of floats. Each struct stores its own size and a pointer to the data. A small set of helpers handles allocation, element access, addition, subtraction, scalar multiplication, and the Hadamard product. The helpers check the bounds, so a size mismatch fails loudly instead of quietly corrupting memory.

I added three operations directly to this toolkit: matrix-vector multiplication, transpose matrix-vector multiplication, and an outer product. These three operations cover the whole forward and backward pass.

```c
struct matrix_f {
    int m;          // number of rows
    int n;          // number of columns
    float *data;
};

struct vector_f {
    int n;
    float *data;
};
```

## A layer is a small bundle of state

Each layer is one struct. It holds its weight matrix, bias vector, pre-activation values `z`, and post-activation values `a`. It also holds a function pointer for the activation function. That one pointer lets the same layer code act as a sigmoid layer or a softmax layer without a chain of `if` statements.

The network itself is then just an array of layers. A forward pass feeds the input through the layers in order. The hidden layer is a sigmoid with 800 units, and the output layer is a softmax with 10 units. The hidden layer is much wider than the output layer because the input has 784 pixels.

```c
struct layer {
    int m;  // input size
    int n;  // output size

    matrix_f *weight;
    vector_f *w0;   // bias
    vector_f *z;    // pre-activation values
    vector_f *a;    // post-activation values

    void (*activation_function)(vector_f *z, vector_f *a);
};
```

## Weights are stored as input by output

I chose to store each weight matrix as `m` by `n`, where `m` is the input size and `n` is the output size. A common choice is the reverse, but I found this layout easier to reason about. The cost is simple. The forward pass needs the transpose of the weight matrix, so I wrote a dedicated multiply function that reads the weights in place. This avoids building a temporary matrix on every forward pass, which matters when training runs for 150,000 iterations.

```c
// forward pass uses weight^T * input without building a transpose
void transpose_matrix_vector_multiply(matrix_f *matrix, vector_f *vec, vector_f *out) {
    for (int j = 0; j < matrix->n; j++) {
        float sum = 0.0f;
        for (int i = 0; i < matrix->m; i++) {
            sum += get_matrix_element(matrix, i, j) * vec->data[i];
        }
        out->data[j] = sum;
    }
}
```

## Training is one example at a time

Training uses stochastic gradient descent on a single random example per iteration. I compute the negative log-likelihood loss, then walk back through the layers to build the gradients. The final layer has a simpler gradient because softmax and negative log-likelihood combine well. Every earlier layer multiplies the incoming gradient by the derivative of the sigmoid. Each weight update subtracts the outer product of the previous activation and the current gradient from the weight matrix.

I kept the learning rate fixed at `0.01` and trained for 150,000 iterations. Weight initialisation uses random values scaled by `sqrt(2 / (m + n))`, which keeps the starting values small enough for learning to start well. I seeded `rand()` with a fixed value so that runs are repeatable.

```c
for (int t = 0; t < epochs; t++) {
    int index = rand() % amount;
    vector_f *input = data[index];
    foward_pass(network, input);

    // error at the output layer
    vector_f *partial_Loss_A_L = create_vector_f(final_layer->n);
    vectorf_subtract(labels[index], final_layer->a, partial_Loss_A_L);

    // multiply the output gradient by the previous activation
    matrix_f *update_weights =
        vectorf_outer_product(network->layers[num_layers - 2]->a, partial_Loss_A_L);

    scalar_product_matrixf(learning_rate, update_weights);
    subtract_matrix_f(update_weights, final_layer->weight);
}
```

## Saving the model is just writing bytes

The GUI needs a trained model without waiting for a long training run. I wrote a small binary format that writes each layer's size, weights, and bias directly with `write()`. Loading reads the same fields back. I do not store the activation function in the file because the network structure is fixed and well known. The model file is small and loads immediately, which keeps the drawing app simple.

```c
void serialise_layer(Layer *layer, int fd) {
    write(fd, &layer->m, sizeof(int));
    write(fd, &layer->n, sizeof(int));

    serialise_matrixf(layer->weight, fd);
    serialise_vectorf(layer->w0, fd);
}
```

## MNIST is read directly

The MNIST files use a simple big-endian binary format. I read the headers with `ntohl`, then read each image as 28 by 28 bytes. I threshold the pixels to binary values instead of scaling them. I chose this because the input is clear and it keeps the maths simple.

```c
vector_f *convert_number_to_vector(Number *number) {
    vector_f *vector = create_vector_f(784);
    int k = 0;

    for (int i = 0; i < 28; i++) {
        for (int j = 0; j < 28; j++) {
            vector->data[k] = number->values[i][j] > 0 ? 1.0f : 0.0f;
            k++;
        }
    }

    return vector;
}
```

## A small GUI to see the result

The second binary is `numbot`, a small raylib window. It shows a 28 by 28 grid where you can draw with the mouse. When you press `Z`, it sends the drawing to the network and prints the probability for each digit. The GUI is not finished yet. It works as a proof of concept, but it still needs a proper clear button and clearer on-screen output. I left it in the repository because it makes the model easy to play with.

```c
void predict() {
    vector_f *input = create_vector_f(784);
    int k = 0;

    for (int i = 0; i < 28; i++) {
        for (int j = 0; j < 28; j++) {
            input->data[k] = 1.0f - grid[i][j];
            k++;
        }
    }

    foward_pass(network, input);

    vector_f *output = network->layers[network->n - 1]->a;
    for (int i = 0; i < output->n; i++) {
        printf("%d = %f\n", i, output->data[i]);
    }
}
```

## What I took away

Building the network from scratch meant I had to understand every multiply, derivative, and byte on disk. The result reaches about 95% accuracy on MNIST. More importantly, the code shows how a small network fits together without a large framework hiding the details. I also learned that small choices, such as weight layout and layer structs, matter a lot when the same operations run thousands of times.
