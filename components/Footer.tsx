import React from 'react';

const Footer: React.FC = () => {
  return (
    <footer id="contact" className="bg-slate-900/50 border-t border-slate-500/30">
      <div className="container mx-auto px-4 sm:px-6 py-4">
        <div className="flex flex-col md:flex-row justify-between items-center text-center md:text-left">
          <div className="mb-4 md:mb-0">
            <p className="text-slate-400">&copy; {new Date().getFullYear()} Automa. Todos los derechos reservados.</p>
          </div>
          <div className="flex space-x-4">
            <a href="#" className="text-slate-400 hover:text-white transition-colors duration-200">Twitter</a>
            <a href="#" className="text-slate-400 hover:text-white transition-colors duration-200">Instagram</a>
            <a href="#" className="text-slate-400 hover:text-white transition-colors duration-200">Facebook</a>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;