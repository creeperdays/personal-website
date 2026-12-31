---
title: "CPU based Inference"
date: "2026-12-29"
---

## Intro

The full code of this project can be found [here](https://github.com/creeperdays/CPUInference).
This was completed within a Research project at university. 

The Graphical Processing Unit (GPU) has become the primary method for inference
because it can handle multiple parallel tasks, improving the execution speed of many
machine learning applications, including inference. However, GPUs
are increasingly expensive, and shortages are becoming more prevalent. CPUs are found in every consumer device and server because they can handle
generalised tasks and vastly outnumber GPUs in the market. Because of this high
availability and much lower cost to serve at scale, CPUs are an important platform to
optimise for. Here, instead of spending capital on new compute
resources, optimising performance on CPUs addresses how companies and researchers
can best utilise existing hardware.

High Performance Computing (HPC) systems, also called supercomputing systems, address some of the world’s most challenging problems. Over the past decades, general-purpose HPC infrastructure has primarily solved scientific problems because these systems can efficiently link 100s-1000s of
compute nodes to achieve large-scale parallelism. HPC systems primarily use a Message Passing Interface (MPI) to link computenodes, enabling efficient communication between nodes and helping achieve high performance. Thus, CPU based HPC systems have the potential to be viable alternative to traditional GPU clusters because they can handle communication and memory management efficiently.

This project will use the Intel Sapphire Rapid (Intel Xeon Platinum 8470Q processors)
nodes [(Intel Corporation, 2026)]( https://www.intel.com/content/www/us/en/products/sku/231727/intel-xeon-platinum-8470q-processor-105m-cache-2-10-ghz/specifications.html) on the Gadi supercomputer hosted by the National
Computational Infrastructure (NCI) of Australia [(NCI, 2026)](https://nci.org.au/media/images/gadi-supercomputer-0) to demonstrate how HPC
systems can support ResNet-50 inference (an Image classification Model). Using Intel MPI, this study demonstrates the
effectiveness of HPC systems for ResNet-50 inference, as well as their key disadvantages.
We will use the MLPerf Inference Datacenter Benchmark to evaluate system performance
[(Reddi et al., 2020)](https://arxiv.org/abs/1911.02549).

This Project does the following: 

1. Extend the state-of-the-art ResNet-50 inference engine developed by Intel (found [here](https://github.com/mlcommons/inference_results_v5.0/tree/main/closed/Intel/code/resnet50/pytorch-cpu)) to scale across multiple
nodes using Intel MPI (a node communication library).
2. Develop 2 frameworks to test the system on both batch processing and simulated
server querying scenarios.
3. Benchmark the results on Gadi using MLPerf Inference Datacenter benchmark.
4. Achieving the highest reported throughput for ResNet-50 for the offline MLPerf
scenario.
5. Achieving competitive latency performance metrics that beat or are on par with
many state-of-the-art GPU implementations.

## Overview of Implementation
The overall architecture and design of the system can be seen below. The original was single node and code only run on a single node. This project extended the single node code to run on a multi-node system such as the Gadi supercomputer utilising data parallelism, which each node gets its own copy of the model weights. On Gadi each rank has its own node and communicates with the master rank sitting on MPI Rank 0. Only 1 rank communicates with the MLPerf load generator and then distributes the images to the worker ranks in a round robin fashion. The key advantage of this is that the batching happens on the dispatcher rank and the worker ranks can focus on inference. 

![Implmentation High Level Overview](/multinode_overview_poster.png)

Message size between nodes is minimal as a copy of the images used for that specific benchmark is loaded on each compute node's RAM before the benchmark starts (this is allowed under the MLPerf rules). 


## Results 
Please see the offical MLPerf [benchmark paper](https://x.com/0xDominiqqq/status/2138080872729341975) for a detailed overview for how the benchmark works. Note all the results presented here are unoffical as they have not been submitted to MLPerf. 

## Measuring the Accuracy
This multinode implementation had an accuracy of 75.604% on the ImageNet Large Scale Visual Recognition Challenge (ILSVRC) (see [here](https://ieeexplore.ieee.org/document/5206848)) measured using MLPerf's built in offline scenario. This is close to the original Intel inference engine of 75.73%. These are both close the original famous ResNet-50 accuracy of 76.46%. 

## Offline Scenario Results 
The offline scenario in the MLPerf datacenter benchmark represents batch processing performances. This means that all queries are given at the start of the benchmark and the inference system can complete the batch of queries as quickly as possible. The best against the best published Offline result from each submitting organisation in the MLPerf datacenter inference round 5.0. At 100 nodes, the Gadi
implementation reaches 1.96M samples/s, 2.5× the highest singlesystem result (Lenovo, 8× H200, 773k samples/s). Gadi results are from this work and
have not been verified by MLCommons. Includes dispatcher and inference
nodes. Note that we could not get above 100 nodes as this was the allocation limit on Gadi. 

![Offline Scenario Results](/offline_results.png)

## Server Scenario 
The server scenario results were not really as good. Here during the benchmark the 99th percentile latency requirement of 15 milliseconds was not met. The reasons for this is discussed below. However, the best Server scenario result was at 41 nodes - adding more nodes saw performance regression being observed. The below image showcases the result, with the P99 latency achieved as well as the achieved throughput for that latency. 

![Server Scenario Results](/server_scenario.png)

As we can see CPU based multinode inference is competitive with the highest performing GPU implementations. While the latency threshold is not met, realistically a human will not be able to notice a 30 millisecond difference. 


## Reasons for Latency Performance
From experimentation on Gadi, the worse latency performance is due to 2 reasons. The first reason is due to the scaling governor set on the A scaling governor is a Linux operating system configuration setting that controls a CPU’s clock frequency and voltage based on current system load. When the scaling governor is set to performance, the CPU runs at the highest possible frequency (drawing the most power). The opposite mode is powersave mode, where the CPU uses the lowest possible clock frequency. This minimises heat and power usage. On
Gadi, the Intel Sapphire Rapid chips use the powersave scaling governor and require root privileges to change this setting. The scaling governor was determined to be issue, because the original Intel implementation was run on a single node in Gadi, the lowest P99 latency achieved was 17 milliseconds, not below the 15 milliseconds required. Since the code run is the same, this suggests it is a hardware configuration issue. Intel's official submission says that the CPUs should be set to performance mode. Additionally, a test was done with the scaling governor changed to performance on Gadi (with the gracious assistance of the NCI). The performance on the Server scenario was measured using a target QPS of 4000. The results are shown below.

![Scaling Governor Results](/scaling_governor.png)

From the results above we can clearly see that changing the scaling governor improved P99 performance significantly, and can attribute the gap in performance for unable to achieve the latency threshold on the Intel implementation. 


The second issue is due to the additional communication overhead due to adding MPI. This was confirmed by running multi-node 
inference on a single inference node with a dispatcher node. This simulates the same inference performance, where it has the same amount of 
compute as the original Intel implementation. Then this was compared against the original intel implementation and inference performance was measured. The results are shown below. 


![MPI overhead](/mpi_overhead.png)

From the image above we can see that MPI worsens latency on almost all percentiles. This is expected, as MPI introduces additional locking and communication protocol which is expected to increase latency especially in a distributed system. 


## Conclusions 
This project shows that CPUs can support inference for batch-processing applications where latency is unconstrained. This throughput for the server
scenario, even with slightly higher latency, surpassed many GPU implementations and was competitive with the best published submissions on MLPerf.
This study observed that clock frequency and MPI communication overhead significantly
impact tail latency and scaling potential across more compute nodes. In practice, a 35
millisecond latency increase is not noticeable to a human; however, it is important to
understand the system’s limitations and capabilities to avoid an exponential increase
in latency. In summary, this study presents a reproducible and extendable framework
for performing inference on CPU-based HPC systems, identifying key advantages and
bottlenecks. It presents CPU-based as a viable alternative to GPUs for large scale
inference, especially on ResNet-50.

## Future Improvements 
This project used relatively old Intel chips, however I suspect huge performance gains could be achieved using the new Intel chips.
We could try different inference methods, such as splitting weights across nodes (model parallelism)
and using different MPI communication patterns. Finally, many HPC systems consist of both CPUs and GPUs, so creating a hybrid multi-
node inference system that uses both will maximise available hardware resources while
also achieving higher throughput and lower latency.

