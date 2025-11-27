import { Navbar } from './Navbar';

export const AdminLayout = ({ children }) => {
  return (
    <div>
      <Navbar />
      <main className="container">{children}</main>
    </div>
  );
};

