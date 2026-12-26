import Container from "@/components/container";
import React, { Suspense } from "react";
import SearchResults from "./search-results";

const page = () => {
  return (
    <Container>
      <Suspense
        fallback={
          <div className="mt-28 pb-32 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
            {Array.from({ length: 12 }).map((_, idx) => (
              <div
                key={idx}
                className="aspect-[2/3] animate-pulse rounded-2xl bg-zinc-800/80"
              />
            ))}
          </div>
        }
      >
        <SearchResults />
      </Suspense>
    </Container>
  );
};

export default page;
