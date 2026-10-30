import "./ProfilePage.css";

const demoProfile = {
  fullName: "Alex Martínez",
  email: "alex.martinez@example.com",
  phone: "+54 11 5555-0100",
  role: "Administrador",
};

export default function ProfilePage() {
  return (
    <>
      <h1>Perfil</h1>
      <p className="profile-page__intro">
        Consultá tus datos de contacto y tu rol en Civitas.
      </p>

      <section className="profile-card" aria-labelledby="profile-information-title">
        <h2 id="profile-information-title">Información del perfil</h2>

        <dl className="profile-details">
          <div>
            <dt>Nombre y apellido</dt>
            <dd>{demoProfile.fullName}</dd>
          </div>
          <div>
            <dt>Correo electrónico</dt>
            <dd>{demoProfile.email}</dd>
          </div>
          <div>
            <dt>Teléfono</dt>
            <dd>{demoProfile.phone}</dd>
          </div>
          <div>
            <dt>Rol</dt>
            <dd>{demoProfile.role}</dd>
          </div>
        </dl>
      </section>
    </>
  );
}
