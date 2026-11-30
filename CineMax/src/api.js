
const API_KEY = import.meta.env.VITE_OMDB_API_KEY

const BASE_URL = 'https://www.omdbapi.com/'

export async function buscarFilmes(nome, pagina = 1) {
  const resposta = await fetch(
    `${BASE_URL}?apikey=${API_KEY}&s=${encodeURIComponent(nome)}&type=movie&page=${pagina}`
  )

  const dados = await resposta.json()

  if (dados.Response === 'False') {
    throw new Error(dados.Error)
  }

  return dados
}

export async function buscarDetalhesFilme(id) {
  const resposta = await fetch(
    `${BASE_URL}?apikey=${API_KEY}&i=${id}&plot=full`
  )

  const dados = await resposta.json()

  if (dados.Response === 'False') {
    throw new Error(dados.Error)
  }

  return dados
}
