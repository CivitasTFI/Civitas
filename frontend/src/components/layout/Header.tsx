import Brand from "../common/Brand";

export default function Header() {
  return (
    <header className="app-header">
      <div className="app-header__content">
        <Brand />
        <p className="app-header__tagline">Gestión de consorcios</p>
      </div>
    </header>
  );
}
