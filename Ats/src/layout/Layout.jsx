import React from 'react';
import { Outlet } from 'react-router-dom';
import TopBar from './TopBar';

const Layout = () => {
  return (
    <div className="min-h-16 flex flex-col">
     
      <TopBar />

     
      <main className="flex-1 p-6 bg-gray-100">
        <Outlet /> 
      </main>

     
      <footer className="bg-gray-200 text-center p-4">
        © 2025 Resume Matcher
      </footer>
    </div>
  );
};

export default Layout;
