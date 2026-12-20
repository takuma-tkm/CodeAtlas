import React from 'react'
import '@fontsource-variable/noto-sans-jp'
import ReactDOM from 'react-dom/client'
import ChordWorkbench from './ui/ChordWorkbench'
import './styles.css'

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <ChordWorkbench />
  </React.StrictMode>,
)
