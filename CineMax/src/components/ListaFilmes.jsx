
import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { buscarFilmes, buscarDetalhesFilme } from '../api.js'
import './ListaFilmes.css'

const pesquisasIniciais = [
  'Batman',
  'Avengers',
  'Spider-Man',
  'Harry Potter',
  'Matrix'
]

function traduzirGenero(genero) {
  const traducoes = {
    Action: 'Ação',
    Adventure: 'Aventura',
    Animation: 'Animação',
    Biography: 'Biografia',
    Comedy: 'Comédia',
    Crime: 'Crime',
    Documentary: 'Documentário',
    Drama: 'Drama',
    Family: 'Família',
    Fantasy: 'Fantasia',
    History: 'História',
    Horror: 'Terror',
    Music: 'Música',
    Musical: 'Musical',
    Mystery: 'Mistério',
    Romance: 'Romance',
    'Sci-Fi': 'Ficção científica',
    Sport: 'Esporte',
    Thriller: 'Suspense',
    War: 'Guerra',
    Western: 'Faroeste'
  }

  return traducoes[genero.trim()] || genero.trim()
}

function ListaFilmes() {
  const [filmes, setFilmes] = useState([])
  const [busca, setBusca] = useState('')
  const [generoSelecionado, setGeneroSelecionado] = useState('Todos')

  const [favoritos, setFavoritos] = useState(() => {
    const salvos = localStorage.getItem('cineverse-favoritos')
    return salvos ? JSON.parse(salvos) : []
  })

  const [mostrarFavoritos, setMostrarFavoritos] = useState(false)
  const [carregando, setCarregando] = useState(true)
  const [erro, setErro] = useState('')
  const [pagina, setPagina] = useState(1)
  const [totalPaginas, setTotalPaginas] = useState(1)
  const [pesquisaRealizada, setPesquisaRealizada] = useState(false)

  useEffect(() => {
    localStorage.setItem('cineverse-favoritos', JSON.stringify(favoritos))
  }, [favoritos])

  useEffect(() => {
    async function carregarFilmesIniciais() {
      try {
        setCarregando(true)
        setErro('')

        const resultados = await Promise.all(
          pesquisasIniciais.map((nome) => buscarFilmes(nome))
        )

        const encontrados = resultados.flatMap(
          (resultado) => resultado.Search || []
        )

        const unicos = [
          ...new Map(
            encontrados.map((filme) => [filme.imdbID, filme])
          ).values()
        ]

        const detalhes = await Promise.all(
          unicos.slice(0, 12).map((filme) =>
            buscarDetalhesFilme(filme.imdbID)
          )
        )

        setFilmes(detalhes)
        setPagina(1)
        setTotalPaginas(1)
        setPesquisaRealizada(false)
      } catch (error) {
        setErro(error.message)
      } finally {
        setCarregando(false)
      }
    }

    carregarFilmesIniciais()
  }, [])

  async function pesquisar(novaPagina = 1) {
    if (!busca.trim()) return

    try {
      setCarregando(true)
      setErro('')
      setGeneroSelecionado('Todos')
      setMostrarFavoritos(false)
      setPesquisaRealizada(true)

      const resultado = await buscarFilmes(busca, novaPagina)

      const detalhes = await Promise.all(
        (resultado.Search || []).map((filme) =>
          buscarDetalhesFilme(filme.imdbID)
        )
      )

      setFilmes(detalhes)
      setPagina(novaPagina)
      setTotalPaginas(
        Math.ceil(Number(resultado.totalResults || 0) / 10)
      )
    } catch (error) {
      setFilmes([])
      setTotalPaginas(1)
      setErro(error.message)
    } finally {
      setCarregando(false)
    }
  }

  function alternarFavorito(id) {
    setFavoritos((atuais) =>
      atuais.includes(id)
        ? atuais.filter((item) => item !== id)
        : [...atuais, id]
    )
  }

  const generos = [
    'Todos',
    ...new Set(
      filmes.flatMap((filme) =>
        filme.Genre
          ? filme.Genre.split(', ').map((g) => g.trim())
          : []
      )
    )
  ]

  const filmesFiltrados = filmes.filter((filme) => {
    const correspondeGenero =
      generoSelecionado === 'Todos' ||
      filme.Genre?.split(', ').includes(generoSelecionado)

    const correspondeFavoritos =
      !mostrarFavoritos || favoritos.includes(filme.imdbID)

    return correspondeGenero && correspondeFavoritos
  })

  return (
    <section className="lista-filmes" id="lista-filmes">
      <div className="topo-lista">
        <h2>Explore os filmes</h2>

        <form
          onSubmit={(e) => {
            e.preventDefault()
            pesquisar(1)
          }}
        >
          <input
            type="text"
            placeholder="Buscar filme..."
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
          />

          <button type="submit">Buscar</button>
        </form>
      </div>

      <div className="filtros">
        {generos.map((genero) => (
          <button
            key={genero}
            className={generoSelecionado === genero ? 'ativo' : ''}
            onClick={() => setGeneroSelecionado(genero)}
          >
            {genero === 'Todos' ? 'Todos' : traduzirGenero(genero)}
          </button>
        ))}

        <button
          className={mostrarFavoritos ? 'ativo' : ''}
          onClick={() => setMostrarFavoritos(!mostrarFavoritos)}
        >
          {mostrarFavoritos ? 'Todos os filmes' : '♥ Meus favoritos'}
        </button>
      </div>

      {carregando && <p>Carregando filmes...</p>}

      {erro && <p className="mensagem-vazia">{erro}</p>}

      {!carregando && !erro && (
        <div className="cards-filmes">
          {filmesFiltrados.map((filme) => (
            <div className="card-filme" key={filme.imdbID}>
              <div className="imagem-filme">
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

                <button
                  className={`botao-favorito ${
                    favoritos.includes(filme.imdbID)
                      ? 'favoritado'
                      : ''
                  }`}
                  onClick={() => alternarFavorito(filme.imdbID)}
                >
                  {favoritos.includes(filme.imdbID) ? '♥' : '♡'}
                </button>
              </div>

              <div className="info-filme">
                <h3>{filme.Title}</h3>

                <p>
                  {filme.Genre && filme.Genre !== 'N/A'
                    ? filme.Genre.split(', ').map(traduzirGenero).join(', ')
                    : 'Gênero não informado'}
                </p>

                <p>{filme.Year}</p>

                <span>
                  ⭐ {filme.imdbRating !== 'N/A'
                    ? filme.imdbRating
                    : 'Sem nota'}
                </span>

                <Link
                  to={`/filme/${filme.imdbID}`}
                  className="botao-detalhes"
                >
                  Ver detalhes
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}

      {!carregando && filmesFiltrados.length === 0 && !erro && (
        <p className="mensagem-vazia">
          Nenhum filme encontrado.
        </p>
      )}

      {!carregando && pesquisaRealizada && filmes.length > 0 && totalPaginas > 1 && (
        <div className="paginacao">
          <button
            disabled={pagina <= 1}
            onClick={() => pesquisar(pagina - 1)}
          >
            Anterior
          </button>

          <span>
            Página {pagina} de {totalPaginas}
          </span>

          <button
            disabled={pagina >= totalPaginas}
            onClick={() => pesquisar(pagina + 1)}
          >
            Próxima
          </button>
        </div>
      )}
    </section>
  )
}

export default ListaFilmes
