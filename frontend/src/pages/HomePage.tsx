import React from 'react';

export const Home: React.FC = () => {
  return (
    <div className="flex-1 p-10 flex flex-col justify-center items-center text-center bg-civitas-background min-h-full">
      <h1 className="text-5xl font-extrabold text-civitas-text tracking-tight mb-3">
        Civitas
      </h1>
      <p className="text-lg font-medium text-civitas-text-muted max-w-md">
        Sistema de Gestión Integral de Consorcios
      </p>
    </div>
  );
};

export default Home;