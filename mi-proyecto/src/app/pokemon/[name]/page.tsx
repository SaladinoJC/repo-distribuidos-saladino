"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import axios from "axios";
import Skeleton from "react-loading-skeleton";
import "react-loading-skeleton/dist/skeleton.css";


interface Pokemon {
  name: string;
  id: number;
  height: number;
  weight: number;
  sprites: {
    front_default: string;
    back_default: string;
    front_shiny: string;
    back_shiny: string;
    other?: {
      ["official-artwork"]?: { front_default: string };
    };
  };
  types: { type: { name: string } }[];
  abilities: { ability: { name: string } }[];
  stats: { base_stat: number; stat: { name: string } }[];
}

interface EvolutionStage {
  name: string;
  image: string;
}

const typeColors: Record<string, string> = {
  grass: "#78C850",
  fire: "#F08030",
  water: "#6890F0",
  bug: "#A8B820",
  normal: "#A8A878",
  poison: "#A040A0",
  electric: "#F8D030",
  ground: "#E0C068",
  fairy: "#EE99AC",
  fighting: "#C03028",
  psychic: "#F85888",
  rock: "#B8A038",
  ghost: "#705898",
  ice: "#98D8D8",
  dragon: "#7038F8",
  dark: "#705848",
  steel: "#B8B8D0",
  flying: "#A890F0",
};

export default function PokemonPage({ params }: { params: { name: string } }) {
  const [pokemon, setPokemon] = useState<Pokemon | null>(null);
  const [evolutions, setEvolutions] = useState<EvolutionStage[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchPokemon() {
      try {
        const response = await axios.get(`https://pokeapi.co/api/v2/pokemon/${params.name}`);
        const speciesResponse = await axios.get(`https://pokeapi.co/api/v2/pokemon-species/${response.data.id}`);
        const evoChainUrl = speciesResponse.data.evolution_chain.url;
        const evoResponse = await axios.get(evoChainUrl);

        const evoChain: EvolutionStage[] = [];
        let evoData = evoResponse.data.chain;
        do {
          const evoName = evoData.species.name;
          const evoDetails = await axios.get(`https://pokeapi.co/api/v2/pokemon/${evoName}`);
          evoChain.push({
            name: evoName,
            image: evoDetails.data.sprites.front_default,
          });
          evoData = evoData.evolves_to[0];
        } while (evoData && evoData.hasOwnProperty("evolves_to"));

        setPokemon(response.data);
        setEvolutions(evoChain);
      } catch (error) {
        console.error("Error al obtener el Pokémon:", error);
      } finally {
        setLoading(false);
      }
    }

    fetchPokemon();
  }, [params.name]);

  if (loading) {
  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-6 p-6">
      {Array.from({ length: 8 }).map((_, i) => (
        <div key={i} className="flex flex-col items-center bg-white/10 rounded-xl p-4">
          <Skeleton circle width={96} height={96} />
          <Skeleton width={80} height={20} style={{ marginTop: 10 }} />
          <Skeleton width={120} height={15} />
        </div>
      ))}
    </div>
  );
}
  if (!pokemon) return <div className="text-center mt-20 text-red-600">No se encontró el Pokémon.</div>;

  const mainType = pokemon.types[0].type.name;
  const bgColor = typeColors[mainType] || "#A8A878";

  return (
    <div
      className="min-h-screen p-6 flex flex-col items-center text-white"
      style={{ background: `linear-gradient(180deg, ${bgColor} 0%, #1e1e1e 100%)` }}
    >
      <div className="max-w-4xl w-full bg-white/10 backdrop-blur-md rounded-2xl p-6 shadow-xl border border-white/20">
        <div className="flex flex-col md:flex-row items-center gap-6">
          <Image
            src={pokemon.sprites.other?.["official-artwork"]?.front_default || pokemon.sprites.front_default}
            alt={pokemon.name}
            width={220}
            height={220}
            className="drop-shadow-lg"
          />
          <div className="flex flex-col gap-2 text-center md:text-left">
            <h1 className="text-4xl font-bold capitalize">{pokemon.name}</h1>
            <div className="flex justify-center md:justify-start gap-3 mt-2">
              {pokemon.types.map((t, i) => (
                <span
                  key={i}
                  className="px-3 py-1 rounded-md font-semibold text-sm border"
                  style={{
                    backgroundColor: "#000",
                    color: typeColors[t.type.name],
                    borderColor: typeColors[t.type.name],
                  }}
                >
                  {t.type.name}
                </span>
              ))}
            </div>
            <p className="text-gray-200 mt-2">Altura: {(pokemon.height / 10).toFixed(1)} m | Peso: {(pokemon.weight / 10).toFixed(1)} kg</p>
            <p className="text-gray-300">
              <strong>Habilidades:</strong> {pokemon.abilities.map((a) => a.ability.name).join(", ")}
            </p>
          </div>
        </div>

        {/* Sprites adicionales */}
        <div className="mt-6 grid grid-cols-2 md:grid-cols-4 gap-4 justify-items-center">
          {pokemon.sprites.front_default && (
            <Image src={pokemon.sprites.front_default} alt="Normal Front" width={96} height={96} />
          )}
          {pokemon.sprites.back_default && (
            <Image src={pokemon.sprites.back_default} alt="Normal Back" width={96} height={96} />
          )}
          {pokemon.sprites.front_shiny && (
            <Image src={pokemon.sprites.front_shiny} alt="Shiny Front" width={96} height={96} />
          )}
          {pokemon.sprites.back_shiny && (
            <Image src={pokemon.sprites.back_shiny} alt="Shiny Back" width={96} height={96} />
          )}
        </div>

        {/* Stats */}
        <h2 className="text-2xl font-semibold mt-8 mb-3 text-center">Estadísticas base</h2>
        <div className="space-y-2">
          {pokemon.stats.map((s, i) => (
            <div key={i}>
              <div className="flex justify-between text-sm text-gray-300">
                <span>{s.stat.name.toUpperCase()}</span>
                <span>{s.base_stat}</span>
              </div>
              <div className="w-full h-3 bg-gray-700 rounded-full overflow-hidden">
                <div
                  className="h-3 rounded-full transition-all duration-700"
                  style={{
                    width: `${(s.base_stat / 255) * 100}%`,
                    backgroundColor: bgColor,
                  }}
                ></div>
              </div>
            </div>
          ))}
        </div>

        {/* Evoluciones */}
        {evolutions.length > 1 && (
          <>
            <h2 className="text-2xl font-semibold mt-10 mb-4 text-center">Cadena evolutiva</h2>
            <div className="flex flex-wrap justify-center gap-6">
              {evolutions.map((evo, idx) => (
                <div key={idx} className="flex flex-col items-center">
                  <Image src={evo.image} alt={evo.name} width={100} height={100} />
                  <span className="capitalize text-gray-100 mt-2">{evo.name}</span>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
