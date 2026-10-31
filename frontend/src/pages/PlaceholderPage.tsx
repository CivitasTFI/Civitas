interface PlaceholderPageProps {
  title: string;
}

export default function PlaceholderPage({ title }: PlaceholderPageProps) {
  return (
    <>
      <h1 className="mb-[0.67em]">{title}</h1>
      <p className="my-[1em]">Esta sección estará disponible próximamente.</p>
    </>
  );
}
