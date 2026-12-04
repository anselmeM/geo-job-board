import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import './index.css'
import App from './App.jsx'

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 5,
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
})

// Global error handler
window.onerror = function (msg, url, line, col, error) {
  console.error('Global error:', msg, 'at', line, col)
  console.error('Stack:', error?.stack)
  return false
}

window.addEventListener('unhandledrejection', function (event) {
  console.error('Unhandled promise rejection:', event.reason)
})

const root = document.getElementById('root')
root.innerHTML = '<div>Loading...</div>'

try {
  createRoot(root).render(
    <StrictMode>
      <QueryClientProvider client={queryClient}>
        <App />
      </QueryClientProvider>
    </StrictMode>,
  )
} catch (e) {
  console.error('Render error:', e)
  root.innerHTML = '<div style="color:red">Error: ' + e.message + '</div>'
}
