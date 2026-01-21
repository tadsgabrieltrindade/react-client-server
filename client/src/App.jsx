import { useState, useEffect } from 'react'
import './App.css'

function App() {
  const [users, setUsers] = useState([])
  const [status, setStatus] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const fetchUsers = async () => {
    setLoading(true)
    setError(null)
    try {
      const response = await fetch('/api/users')
      if (!response.ok) throw new Error('Erro ao buscar usuários')
      const data = await response.json()
      setUsers(data)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const fetchStatus = async () => {
    setLoading(true)
    setError(null)
    try {
      const response = await fetch('/api/status')
      if (!response.ok) throw new Error('Erro ao buscar status')
      const data = await response.json()
      setStatus(data)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchUsers()
    fetchStatus()
  }, [])

  return (
    <div className="App">
      <header className="App-header">
        <h1>🚀 React Client + Express Server</h1>
        <p>Teste de Deploy com PM2 e IIS</p>
      </header>

      <main className="container">
        {error && (
          <div className="error-box">
            ⚠️ Erro: {error}
          </div>
        )}

        <section className="card">
          <h2>Status do Servidor</h2>
          {status ? (
            <div className="status-info">
              <p><strong>Status:</strong> <span className="status-badge">{status.status}</span></p>
              <p><strong>Uptime:</strong> {Math.floor(status.uptime)} segundos</p>
              <p><strong>Ambiente:</strong> {status.environment}</p>
            </div>
          ) : (
            <p>Carregando...</p>
          )}
          <button onClick={fetchStatus} disabled={loading}>
            🔄 Atualizar Status
          </button>
        </section>

        <section className="card">
          <h2>Usuários do Sistema</h2>
          {loading && <p>Carregando...</p>}
          {users.length > 0 ? (
            <table>
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Nome</th>
                  <th>Email</th>
                </tr>
              </thead>
              <tbody>
                {users.map(user => (
                  <tr key={user.id}>
                    <td>{user.id}</td>
                    <td>{user.name}</td>
                    <td>{user.email}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            !loading && <p>Nenhum usuário encontrado</p>
          )}
          <button onClick={fetchUsers} disabled={loading}>
            🔄 Recarregar Usuários
          </button>
        </section>
      </main>

      <footer className="footer">
        <p>Deploy com PM2 + IIS • React + Express</p>
      </footer>
    </div>
  )
}

export default App
