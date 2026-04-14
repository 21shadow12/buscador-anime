import { useState, memo, useEffect } from 'react';

// 1. COMPONENTE DE TARJETA (Optimizado)
const TarjetaAnime = memo(({ anime, onClick }) => {
  return (
    <div 
      onClick={() => onClick(anime)}
      className="bg-slate-800/50 rounded-2xl overflow-hidden border border-slate-700 hover:border-purple-500 transition-all duration-300 hover:shadow-xl hover:shadow-purple-500/20 flex flex-col cursor-pointer transform hover:-translate-y-2"
    >
      <div className="h-72 overflow-hidden bg-slate-900 relative">
        <div className="absolute top-3 right-3 bg-black/60 text-white text-xs font-bold px-3 py-1 rounded-full z-10 border border-slate-600">
          ▶ Ver Info
        </div>
        <img
          src={anime.images.webp.large_image_url}
          alt={anime.title}
          loading="lazy"
          className="w-full h-full object-cover object-top hover:scale-110 transition-transform duration-500"
        />
      </div>
      
      <div className="p-6 flex-1 flex flex-col">
        <h2 className="text-xl font-bold text-slate-100 mb-2 line-clamp-1" title={anime.title}>
          {anime.title}
        </h2>
        <div className="flex justify-between items-center text-sm mb-4">
          <span className="bg-slate-700 text-slate-300 px-3 py-1 rounded-full font-medium">
            Año: {anime.year || '???'}
          </span>
          <span className="text-yellow-400 font-bold flex items-center">
            ⭐ {anime.score || 'N/A'}
          </span>
        </div>
        <p className="text-slate-400 text-sm leading-relaxed line-clamp-4">
          {anime.synopsis || 'Sin sinopsis disponible.'}
        </p>
      </div>
    </div>
  );
});

// 2. COMPONENTE PRINCIPAL
function App() {
  const [busqueda, setBusqueda] = useState('');
  const [tipo, setTipo] = useState(''); 
  const [resultados, setResultados] = useState([]);
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState('');
  
  const [animeActivo, setAnimeActivo] = useState(null);
  const [mostrarVideo, setMostrarVideo] = useState(false);

  // Control del rendimiento del video
  useEffect(() => {
    if (animeActivo) {
      const timer = setTimeout(() => {
        setMostrarVideo(true);
      }, 200);
      return () => clearTimeout(timer);
    } else {
      setMostrarVideo(false);
    }
  }, [animeActivo]);

  // Función de búsqueda limpia
  const buscarAnime = async (e) => {
    e.preventDefault();
    if (!busqueda) return;

    setCargando(true);
    setError('');
    setResultados([]);

    try {
      const busquedaLimpia = encodeURIComponent(busqueda.trim());
      let urlAvanzada = `https://api.jikan.moe/v4/anime?q=${busquedaLimpia}`;
      
      if (tipo) {
        urlAvanzada += `&type=${tipo}`;
      }
      
      const respuesta = await fetch(urlAvanzada);
      const datos = await respuesta.json();

      if (datos.data && datos.data.length > 0) {
        setResultados(datos.data);
      } else {
        setError('No se encontraron archivos con esos parámetros.');
      }
    } catch (err) {
      setError('Hubo un error de conexión con la base de datos central.');
    } finally {
      setCargando(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-900 text-white p-8 font-sans relative">
      <div className="max-w-5xl mx-auto">
        
        {/* Encabezado */}
        <h1 className="text-4xl md:text-5xl font-extrabold text-center mb-8">
          Bóveda <span className="text-purple-500">Retro Anime</span> 📺
        </h1>

        {/* Formulario de Búsqueda */}
        <form onSubmit={buscarAnime} className="flex flex-col md:flex-row gap-4 mb-12">
          <input
            type="text"
            placeholder="Ej. Evangelion, Cowboy Bebop, Akira..."
            className="flex-1 bg-slate-800 border border-slate-700 rounded-xl px-6 py-4 text-lg focus:outline-none focus:border-purple-500 shadow-inner"
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
          />
          
          <select 
            className="bg-slate-800 border border-slate-700 rounded-xl px-6 py-4 text-lg focus:outline-none focus:border-purple-500 text-slate-300 cursor-pointer appearance-none"
            value={tipo}
            onChange={(e) => setTipo(e.target.value)}
          >
            <option value="">Todo el contenido</option>
            <option value="tv">Series de TV</option>
            <option value="movie">Películas</option>
            <option value="ova">OVAs</option>
            <option value="special">Especiales</option>
          </select>

          <button
            type="submit"
            className="bg-purple-600 hover:bg-purple-500 px-10 py-4 rounded-xl font-bold text-lg transition-all transform hover:-translate-y-1 shadow-lg shadow-purple-500/30"
          >
            Buscar
          </button>
        </form>

        {/* Mensajes de estado */}
        {cargando && <p className="text-center text-xl text-slate-400 animate-pulse">Buscando en los archivos...</p>}
        {error && <p className="text-center text-xl text-red-400 bg-red-900/20 py-3 rounded-lg border border-red-900/50">{error}</p>}

        {/* Cuadrícula de Resultados */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {resultados.map((anime) => (
            <TarjetaAnime key={anime.mal_id} anime={anime} onClick={setAnimeActivo} />
          ))}
        </div>
      </div>

      {/* Ventana Emergente (Modal) */}
      {animeActivo && (
        <div className="fixed inset-0 bg-black/95 z-50 flex items-center justify-center p-4 transition-opacity">
          <div className="bg-slate-900 border border-slate-700 rounded-2xl w-full max-w-4xl overflow-hidden shadow-2xl relative flex flex-col max-h-[90vh]">
            
            <button onClick={() => setAnimeActivo(null)} className="absolute top-4 right-4 bg-slate-800 hover:bg-red-500 text-white w-10 h-10 rounded-full flex items-center justify-center font-bold transition-colors z-10">
              X
            </button>
            
            <div className="p-6 md:p-8 overflow-y-auto">
              <h2 className="text-3xl font-bold text-white mb-2 pr-10">{animeActivo.title}</h2>
              <h3 className="text-slate-400 mb-6">{animeActivo.title_japanese}</h3>
              
              <div className="aspect-video bg-slate-950 rounded-xl overflow-hidden mb-6 border border-slate-800 flex items-center justify-center">
                {!mostrarVideo ? (
                  <p className="text-slate-500 animate-pulse font-medium">Cargando reproductor...</p>
                ) : animeActivo.trailer?.embed_url ? (
                  <iframe className="w-full h-full" src={animeActivo.trailer.embed_url} title="Trailer" frameBorder="0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowFullScreen></iframe>
                ) : (
                  <div className="flex flex-col items-center justify-center text-slate-500">
                    <span className="text-4xl mb-2">📼</span>
                    <p>No hay tráiler disponible en los archivos</p>
                  </div>
                )}
              </div>
              
              <div className="mb-6">
                <h4 className="text-slate-400 text-sm font-bold uppercase tracking-wider mb-3">Géneros</h4>
                <div className="flex flex-wrap gap-2">
                  {animeActivo.genres.map((g) => (
                    <span key={g.mal_id} className="bg-purple-900/40 text-purple-300 text-sm font-semibold px-4 py-1.5 rounded-full border border-purple-700/50">
                      {g.name}
                    </span>
                  ))}
                </div>
              </div>
              
              <div>
                <h4 className="text-slate-400 text-sm font-bold uppercase tracking-wider mb-3">Sinopsis Completa</h4>
                <p className="text-slate-300 leading-relaxed">{animeActivo.synopsis || 'No hay información registrada.'}</p>
              </div>
            </div>

          </div>
        </div>
      )}
    </div>
  );
}

export default App;