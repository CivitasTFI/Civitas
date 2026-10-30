import Brand from "../common/Brand";

export default function Header() {
  return (
    <header className="bg-civitas-primary text-white">
      <div className="mx-auto flex max-w-[1200px] flex-wrap items-center justify-between gap-4 px-6 py-4 [@media(width<=600px)]:flex-col [@media(width<=600px)]:items-start [@media(width<=600px)]:gap-2 [@media(width<=600px)]:px-4">
        <Brand />
        <p className="m-0 text-sm/normal text-civitas-header-muted">Gestión de consorcios</p>
      </div>
    </header>
  );
}
