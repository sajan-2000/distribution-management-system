import { Navbar } from './Navbar';

export const CustomerLayout = ({ children }) => {
  return (
    <div>
      <Navbar />
      <main className="container">{children}</main>
    </div>
  );
};

