import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { buscarDetalhesFilme } from '../api.js'
import './Banner.css'

function Banner() {
  const [filme, setFilme] = useState(null)

  useEffect(() => {
    async function carregarDestaque() {
      try {
        const resultado = await buscarDetalhesFilme('tt15239678')
        setFilme(resultado)
      } catch (error) {
        console.log(error.message)
      }
    }

    carregarDestaque()
  }, [])

  function explorarFilmes() {
    document.getElementById('lista-filmes')?.scrollIntoView({
      behavior: 'smooth'
    })
  }

  return (
    <section className="banner">
      <div className="banner-imagem">
        <img
          src="https://image.tmdb.org/t/p/original/8b8R8l88Qje9dn9OE8PY05Nxl1X.jpg"
          alt="Duna: Parte Dois"
        />
      </div>

      <div className="banner-content">
        <span className="banner-tag">FILME EM DESTAQUE</span>

        <h2>Duna: Parte Dois</h2>

        {filme && (
          <div className="banner-informacoes">
            <span>{filme.Year}</span>
            <span>⭐ {filme.imdbRating}</span>
            <span>{filme.Runtime}</span>
          </div>
        )}

        <p>
          Paul Atreides se une a Chani e aos Fremen em uma jornada
          de vingança e destino. Enquanto enfrenta poderosos
          inimigos, ele precisa decidir entre o amor e o futuro
          de todo o universo.
        </p>

        {filme && (
          <Link
            to={`/filme/${filme.imdbID}`}
            className="banner-botao"
          >
            Ver detalhes
          </Link>
        )}

        <button onClick={explorarFilmes}>
          Explorar filmes
        </button>
      </div>
    </section>
  )
}

export default Banner