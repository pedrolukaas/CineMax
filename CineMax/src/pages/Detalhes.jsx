import { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import { buscarDetalhesFilme } from '../api.js'
import Header from '../components/Header.jsx'
import './Detalhes.css'
import Footer from '../components/Footer.jsx'

async function traduzirTexto(texto) {
  if (!texto || texto === 'N/A') return texto

  try {
    const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=en&tl=pt&dt=t&q=${encodeURIComponent(texto)}`
    const resposta = await fetch(url)
    const dados = await resposta.json()

    return dados[0].map(item => item[0]).join('')
  } catch (error) {
    return texto
  }
}

function traduzirClassificacao(classificacao) {
  const classificacoes = {
    'G': 'Livre',
    'PG': '10 anos',
    'PG-13': '13 anos',
    'R': '16 anos',
    'NC-17': '18 anos'
  }

  return classificacoes[classificacao] || classificacao
}

function Detalhes() {
  const { id } = useParams()
  const [filme, setFilme] = useState(null)
  const [carregando, setCarregando] = useState(true)
  const [erro, setErro] = useState('')

  useEffect(() => {
    async function carregarFilme() {
      try {
        setCarregando(true)
        setErro('')

        const dados = await buscarDetalhesFilme(id)

        const campos = [
          'Genre',
          'Plot',
          'Director',
          'Actors',
          'Writer',
          'Country',
          'Awards'
        ]

        const traducoes = await Promise.all(
          campos.map(campo => traduzirTexto(dados[campo]))
        )

        const filmeTraduzido = { ...dados }

        campos.forEach((campo, index) => {
          filmeTraduzido[campo] = traducoes[index]
        })

        setFilme(filmeTraduzido)
      } catch (error) {
        setErro(error.message)
      } finally {
        setCarregando(false)
      }
    }

    carregarFilme()
  }, [id])

  if (carregando) {
    return (
      <>
        <Header />
        <p className="estado-detalhes">Carregando filme...</p>
      </>
    )
  }

  if (erro || !filme) {
    return (
      <>
        <Header />
        <p className="estado-detalhes">
          {erro || 'Filme não encontrado.'}
        </p>
        <Link to="/catalogo">Voltar ao catálogo</Link>
      </>
    )
  }

  return (
    <>
      <Header />

      <section className="detalhes-filme">
        <div className="detalhes-poster">
          <img
            src={
              filme.Poster && filme.Poster !== 'N/A'
                ? filme.Poster
                : 'https://placehold.co/300x450/121b1b/2dd4bf?text=CineMax'
            }
            alt={filme.Title}
            onError={(e) => {
              e.target.onerror = null
              e.target.src = 'https://placehold.co/300x450/121b1b/2dd4bf?text=CineMax'
            }}
          />
        </div>

        <div className="detalhes-conteudo">
          <h1>{filme.Title}</h1>

          <div className="detalhes-informacoes">
            <span>{filme.Year}</span>
            <span>{traduzirClassificacao(filme.Rated)}</span>
            <span>{filme.Runtime}</span>
          </div>

          <p className="detalhes-genero">{filme.Genre}</p>

          <div className="detalhes-nota">
            <span>★</span>
            <strong>{filme.imdbRating}</strong>
            <small>/ 10 IMDb</small>
          </div>

          <h2>Sinopse</h2>
          <p>{filme.Plot}</p>

          <div className="detalhes-extra">
            <p><strong>Diretor:</strong> {filme.Director}</p>
            <p><strong>Elenco:</strong> {filme.Actors}</p>
            <p><strong>Roteiro:</strong> {filme.Writer}</p>
            <p><strong>País:</strong> {filme.Country}</p>
            <p><strong>Prêmios:</strong> {filme.Awards}</p>
            <p><strong>Votos:</strong> {filme.imdbVotes}</p>
          </div>

          <Link to="/catalogo" className="botao-voltar">
            Voltar ao catálogo
          </Link>
        </div>
      </section>
    </>
  )
}

export default Detalhes