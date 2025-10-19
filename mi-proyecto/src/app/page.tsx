"use client";

import { useEffect, useState } from "react";
import axios from "axios";
import Link from "next/link";

type BasicPokemon = {
  name: string;
  url: string;
};

type Stat = {
  name: string;
  value: number;
};

type PokemonDetail = {
  id: number;
  name: string;
  image: string | null;
  types: string[];
  abilities: string[];
  stats: Stat[];
  base_experience: number;
  height: number;
  weight: number;
  url: string;
};

const typeColors: Record<string, string> = {
  normal: "bg-gray-400 text-white",
  fire: "bg-red-500 text-white",
  water: "bg-blue-500 text-white",
  grass: "bg-green-500 text-white",
  electric: "bg-yellow-400 text-black",
  ice: "bg-cyan-300 text-black",
  fighting: "bg-orange-700 text-white",
  poison: "bg-purple-500 text-white",
  ground: "bg-yellow-700 text-white",
  flying: "bg-indigo-300 text-black",
  psychic: "bg-pink-500 text-white",
  bug: "bg-lime-600 text-white",
  rock: "bg-stone-500 text-white",
  ghost: "bg-indigo-700 text-white",
  dragon: "bg-purple-700 text-white",
  dark: "bg-gray-800 text-white",
  steel: "bg-slate-500 text-white",
  fairy: "bg-pink-300 text-black",
};

export default function PokemonPage() {
  const [pokemons, setPokemons] = useState<PokemonDetail[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState<string>("");

  const fetchPokemons = async () => {
    try {
      setLoading(true);
      const listRes = await axios.get(
        `https://pokeapi.co/api/v2/pokemon?limit=151&offset=0`
      );
      const list: BasicPokemon[] = listRes.data.results;

      const details = await Promise.all(
        list.map(async (p) => {
          const r = await axios.get(p.url);
          const d = r.data;
          const image =
            d.sprites?.other?.["official-artwork"]?.front_default ||
            d.sprites?.front_default ||
            null;

          return {
            id: d.id,
            name: d.name,
            image,
            types: d.types.map((t: any) => t.type.name),
            abilities: d.abilities.map((a: any) => a.ability.name),
            stats: d.stats.map((s: any) => ({
              name: s.stat.name,
              value: s.base_stat,
            })),
            base_experience: d.base_experience ?? 0,
            height: d.height ?? 0,
            weight: d.weight ?? 0,
            url: p.url,
          } as PokemonDetail;
        })
      );

      setPokemons(details);
    } catch (err) {
      console.error("Error fetching pokemons:", err);
      setError("No se pudieron cargar los pokemons.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPokemons();
  }, []);

  const filtered = pokemons.filter((p) =>
    p.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <section>
      <h1 className="text-3xl font-bold mb-2">Listado de Pokémons</h1>

      <input
        type="text"
        placeholder="Buscar Pokémon..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        className="border px-2 py-1 rounded mb-4"
      />

      {loading && <p>Cargando pokemons…</p>}
      {error && <p className="text-red-600">{error}</p>}

      {!loading && !error && (
        <ul className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {filtered.map((p) => {
            const color = typeColors[p.types[0]] || "bg-gray-200";
            return (
              <li key={p.id}>
                <Link
                  href={`/pokemon/${p.name}`}
                  className={`block p-4 rounded-lg shadow hover:shadow-lg hover:scale-105 transition-transform ${color}`}
                >
                  <div className="flex items-start gap-4">
                    <div className="w-24 h-24 flex items-center justify-center">
                      {p.image ? (
                        <img
                          src={p.image}
                          alt={p.name}
                          width={96}
                          height={96}
                          style={{ objectFit: "contain" }}
                        />
                      ) : (
                        <span>sin imagen</span>
                      )}
                    </div>
                    <div className="flex-1">
                      <h3 className="text-lg font-semibold capitalize">{p.name}</h3>
                      <div className="flex flex-wrap gap-1 mt-1">
                        {p.types.map((t) => (
                          <span
                            key={t}
                            className={`px-2 py-0.5 rounded text-xs font-medium border border-white ${typeColors[t]}`}
                          >
                            {t}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
