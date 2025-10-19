"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import axios from "axios";
import Link from "next/link";
import Skeleton from "react-loading-skeleton";
import "react-loading-skeleton/dist/skeleton.css";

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

const fetchPokemons = async (limit: number): Promise<PokemonDetail[]> => {
  const listRes = await axios.get(
    `https://pokeapi.co/api/v2/pokemon?limit=${limit}&offset=0`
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

  return details;
};

const PokemonSkeleton = () => (
  <div className="block p-4 rounded-lg shadow bg-gray-200">
    <div className="flex items-start gap-4">
      <Skeleton width={96} height={96} />
      <div className="flex-1">
        <Skeleton width={120} height={24} />
        <div className="flex gap-1 mt-1">
          <Skeleton width={60} height={20} />
          <Skeleton width={60} height={20} />
        </div>
      </div>
    </div>
  </div>
);

export default function PokemonPage() {
  const [limit, setLimit] = useState<number>(20);
  const [search, setSearch] = useState<string>("");

  const { data: pokemons = [], isLoading, error } = useQuery({
    queryKey: ["pokemons", limit],
    queryFn: () => fetchPokemons(limit),
    staleTime: 1000 * 60 * 5, // 5 minutos
  });

  const filtered = pokemons.filter((p) =>
    p.name.toLowerCase().includes(search.toLowerCase())
  );

  const handleLoadMore = () => {
    setLimit((prev) => prev + 20);
  };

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

      {isLoading && (
        <ul className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {Array.from({ length: limit }).map((_, i) => (
            <li key={i}>
              <PokemonSkeleton />
            </li>
          ))}
        </ul>
      )}

      {error && (
        <p className="text-red-600">
          No se pudieron cargar los pokemons.
        </p>
      )}

      {!isLoading && !error && (
        <>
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
                        <h3 className="text-lg font-semibold capitalize">
                          {p.name}
                        </h3>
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

          {limit < 151 && (
            <div className="flex justify-center mt-6">
              <button
                onClick={handleLoadMore}
                className="bg-black text-white px-6 py-3 rounded-lg font-semibold hover:bg-gray-800 transition-colors"
              >
                Cargar más Pokémon
              </button>
            </div>
          )}
        </>
      )}
    </section>
  );
}