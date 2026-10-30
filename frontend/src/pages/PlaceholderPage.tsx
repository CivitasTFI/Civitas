interface PlaceholderPageProps {
  title: string;
}

export default function PlaceholderPage({ title }: PlaceholderPageProps) {
  return (
    <>
      <h1>{title}</h1>
      <p>Esta sección estará disponible próximamente.</p>
    </>
  );
}
