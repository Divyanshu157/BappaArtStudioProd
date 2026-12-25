import {useLocation} from 'react-router-dom';
import Metadata from '../Metadata';
import type {Product} from '../../data';
import React from 'react';
import Navbar from './Navbar';
import Footer from './Footer';

interface LayoutProps {
  product?:Product;
  children: React.ReactNode;
  transparentNavbar?: boolean;
}

const Layout: React.FC<LayoutProps> = ({ product,children, transparentNavbar = false }) => {
  return (
    <div className="flex flex-col min-h-screen relative">
      <Metadata path={useLocation().pathname} product={product}/>
      <div className="site-background" aria-hidden="true" />
      <div className="relative z-10 flex flex-col min-h-screen">
        <header>
          <Navbar transparent={transparentNavbar} />
        </header>
        <main className="flex-grow bg-transparent">
          {children}
        </main>
        <footer>
          <Footer />
        </footer>
      </div>
    </div>
  );
};

export default Layout;
