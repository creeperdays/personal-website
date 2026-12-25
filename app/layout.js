import Navbar from "./navbar";
import Sidebar from "./sidebar";
import './ui/global.css';

export const metadata = {
  title: 'Sabeer Nayyar',
  description: 'My personal portfolio',
  name:"viewport",
  content:"width=device-width, initial-scale=1.0",
};
 
export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="background">
        <div className="shell">
          <Sidebar />
          <main className="shell__main page container">
            <Navbar/>
            {children}
          </main>
        </div>
    </body>
    </html>
  );
}
