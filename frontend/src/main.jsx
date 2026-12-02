import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App.jsx';
import { AuthProvider } from './context/AuthContext.jsx';
import { CartProvider } from './context/CartContext.jsx';

import './styles/style.css';
import './styles/home.css';
import './styles/catalogo.css';
import './styles/carrinho.css';
import './styles/rank.css';
import './styles/galeria.css';
import './styles/sobre.css';
import './styles/faq.css';
import './styles/contato.css';
import './styles/extras.css';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <AuthProvider>
        <CartProvider>
          <App />
        </CartProvider>
      </AuthProvider>
    </BrowserRouter>
  </React.StrictMode>
);
