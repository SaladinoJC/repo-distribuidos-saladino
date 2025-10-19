import Skeleton from "react-loading-skeleton";
import "react-loading-skeleton/dist/skeleton.css";

export default function Loading() {
  return (
    <div
      className="min-h-screen p-6 flex flex-col items-center text-white"
      style={{
        background: "linear-gradient(180deg, #A8A878 0%, #1e1e1e 100%)",
      }}
    >
      <div className="max-w-4xl w-full bg-white/10 backdrop-blur-md rounded-2xl p-6 shadow-xl border border-white/20">
        <div className="flex flex-col md:flex-row items-center gap-6">
          <Skeleton width={220} height={220} />
          <div className="flex flex-col gap-2 text-center md:text-left w-full">
            <Skeleton width={200} height={40} />
            <div className="flex justify-center md:justify-start gap-3 mt-2">
              <Skeleton width={80} height={30} />
              <Skeleton width={80} height={30} />
            </div>
            <Skeleton width={250} height={20} style={{ marginTop: 8 }} />
            <Skeleton width={300} height={20} />
          </div>
        </div>

        <div className="mt-6 grid grid-cols-2 md:grid-cols-4 gap-4 justify-items-center">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} width={96} height={96} />
          ))}
        </div>

        <h2 className="text-2xl font-semibold mt-8 mb-3 text-center">
          <Skeleton width={200} height={30} />
        </h2>
        <div className="space-y-2">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i}>
              <div className="flex justify-between text-sm text-gray-300 mb-1">
                <Skeleton width={80} height={15} />
                <Skeleton width={30} height={15} />
              </div>
              <Skeleton height={12} />
            </div>
          ))}
        </div>

        <h2 className="text-2xl font-semibold mt-10 mb-4 text-center">
          <Skeleton width={200} height={30} />
        </h2>
        <div className="flex flex-wrap justify-center gap-6">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="flex flex-col items-center">
              <Skeleton width={100} height={100} />
              <Skeleton width={80} height={20} style={{ marginTop: 8 }} />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}