import '@fontsource-variable/schibsted-grotesk/wght.css'
import '@fontsource-variable/jetbrains-mono/wght.css'
import '@fontsource/ibm-plex-sans-arabic/arabic-400.css'
import '@fontsource/ibm-plex-sans-arabic/arabic-600.css'
import './styles/base.css'
import './styles/accueil.css'
import './styles/console.css'
import './styles/transformer.css'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { HashRouter, Navigate, Route, Routes } from 'react-router-dom'
import { Coque } from './composants/Coque'
import { Accueil } from './pages/Accueil'
import { Conformite } from './pages/Conformite'
import { Demo } from './pages/Demo'
import { FicheFaille } from './pages/FicheFaille'
import { Failles } from './pages/Failles'
import { Rapport } from './pages/Rapport'
import { Socle } from './pages/Socle'
import { TableauDeBord } from './pages/TableauDeBord'
import { Transformer } from './pages/transformer/Transformer'

createRoot(document.getElementById('racine')!).render(
  <StrictMode>
    <HashRouter>
      <Routes>
        <Route path="/" element={<Accueil />} />
        <Route path="/rapport" element={<Rapport />} />
        <Route path="/app" element={<Coque />}>
          <Route index element={<TableauDeBord />} />
          <Route path="demo" element={<Demo />} />
          <Route path="failles" element={<Failles />} />
          <Route path="failles/:id" element={<FicheFaille />} />
          <Route path="transformer/:volet?" element={<Transformer />} />
          <Route path="conformite" element={<Conformite />} />
          <Route path="socle" element={<Socle />} />
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </HashRouter>
  </StrictMode>,
)
