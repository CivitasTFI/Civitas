const demoProfile = {
  fullName: "Alex Martínez",
  email: "alex.martinez@example.com",
  phone: "+54 11 5555-0100",
  role: "Administrador",
};

export default function ProfilePage() {
  return (
    <>
      <h1 className="mb-[0.67em]">Perfil</h1>
      <p className="m-0 mb-6 text-civitas-text-muted">
        Consultá tus datos de contacto y tu rol en Civitas.
      </p>

      <section
        className="max-w-[760px] rounded-xl border border-solid border-civitas-border bg-white p-6 [@media(width<=600px)]:p-4"
        aria-labelledby="profile-information-title"
      >
        <h2
          id="profile-information-title"
          className="m-0 mb-6 text-lg/[1.3] font-bold"
        >
          Información del perfil
        </h2>

        <dl className="m-0 grid grid-cols-2 gap-6 [@media(width<=600px)]:grid-cols-1 [@media(width<=600px)]:gap-4">
          <div>
            <dt className="text-sm/normal text-civitas-text-muted">Nombre y apellido</dt>
            <dd className="m-0 mt-1.5 wrap-anywhere font-medium">{demoProfile.fullName}</dd>
          </div>
          <div>
            <dt className="text-sm/normal text-civitas-text-muted">Correo electrónico</dt>
            <dd className="m-0 mt-1.5 wrap-anywhere font-medium">{demoProfile.email}</dd>
          </div>
          <div>
            <dt className="text-sm/normal text-civitas-text-muted">Teléfono</dt>
            <dd className="m-0 mt-1.5 wrap-anywhere font-medium">{demoProfile.phone}</dd>
          </div>
          <div>
            <dt className="text-sm/normal text-civitas-text-muted">Rol</dt>
            <dd className="m-0 mt-1.5 wrap-anywhere font-medium">{demoProfile.role}</dd>
          </div>
        </dl>
      </section>
    </>
  );
}
