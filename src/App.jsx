import { useState } from 'react';

function App() {
  // 1. NUESTRA MEMORIA (Estados)
  const [busqueda, setBusqueda] = useState('');
  const [resultados, setResultados] = useState([]);
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState('');

  // 2. EL COMUNICADOR CON INTERNET (Función asíncrona)
  const buscarAnime = async (e) => {
    e.preventDefault(); // Evita que la página recargue al hacer Enter
    if (!busqueda) return; // Si está vacío, no hace nada

    setCargando(true);
    setError('');
    setResultados([]); // Limpiamos resultados anteriores

    try {
      // Le pedimos la información a la base de datos de Jikan (MyAnimeList)
      const respuesta = await fetch(`https://api.jikan.moe/v4/anime?q=${busqueda}&sfw`);
      const datos = await respuesta.json();

      if (datos.data && datos.data.length > 0) {
        setResultados(datos.data); // Guardamos los resultados en la memoria
      } else {
        setError('No se encontraron animes con ese nombre.');
      }
    } catch (err) {
      setError('Hubo un error de conexión. Intenta de nuevo.');
    } finally {
      setCargando(false); // Apagamos el mensaje de "Cargando..."
    }
  };

  // 3. LA INTERFAZ VISUAL (Lo que el usuario ve)
  return (
    <div className="min-h-screen bg-slate-900 text-white p-8 font-sans">
      <div className="max-w-5xl mx-auto">
        
        {/* Encabezado */}
        <h1 className="text-4xl md:text-5xl font-extrabold text-center mb-8">
          Bóveda <span className="text-purple-500 hover:text-red-500">Anime</span> 📺
        </h1>

        {/* Barra de Búsqueda */}
        <form onSubmit={buscarAnime} className="flex flex-col md:flex-row gap-4 mb-12">
          <input
            type="text"
            placeholder="Ej. Evangelion, Cowboy Bebop, Akira..."
            className="flex-1 bg-slate-800 border border-slate-700 rounded-xl px-6 py-4 text-lg focus:outline-none focus:border-purple-500 shadow-inner"
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
          />
          <button
            type="submit"
            className="bg-purple-600 hover:bg-purple-500 px-10 py-4 rounded-xl font-bold text-lg transition-all transform hover:-translate-y-1 shadow-lg shadow-purple-500/30"
          >
            Buscar
          </button>
        </form>

        {/* Mensajes del Sistema */}
        {cargando && <p className="text-center text-xl text-slate-400 animate-pulse">Buscando en los archivos...</p>}
        {error && <p className="text-center text-xl text-red-400 bg-red-900/20 py-3 rounded-lg border border-red-900/50">{error}</p>}

        {/* Galería de Resultados */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {resultados.map((anime) => (
            <div key={anime.mal_id} className="bg-slate-800/50 rounded-2xl overflow-hidden border border-slate-700 hover:border-purple-500/50 transition-all duration-300 hover:shadow-xl hover:shadow-purple-500/10 flex flex-col">
              
              {/* Imagen del Anime */}
              <div className="h-72 overflow-hidden bg-slate-900">
                <img
                  src={anime.images.webp.large_image_url}
                  alt={anime.title}
                  className="w-full h-full object-cover object-top hover:scale-105 transition-transform duration-500"
                />
              </div>
              
              {/* Información */}
              <div className="p-6 flex-1 flex flex-col">
                <h2 className="text-xl font-bold text-slate-100 mb-2 line-clamp-1" title={anime.title}>
                  {anime.title}
                </h2>
                
                <div className="flex justify-between items-center text-sm mb-4">
                  <span className="bg-slate-700 text-slate-300 px-3 py-1 rounded-full font-medium">
                    Año: {anime.year || '???'}
                  </span>
                  <span className="text-yellow-400 font-bold flex items-center hover:text-blue-200">
                    ⭐ {anime.score || 'N/A'}
                  </span>
                </div>
                
                <p className="text-slate-400 text-sm leading-relaxed line-clamp-4">
                  {anime.synopsis || 'Sin sinopsis disponible en los registros.'}
                </p>
              </div>

            </div>
          ))}
        </div>

      </div>
    </div>
  );
}

export default App;