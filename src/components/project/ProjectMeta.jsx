// Role, Client, Services and Year in a row.
export default function ProjectMeta({ project }) {
  const fields = [
    ["Role", project.role],
    ["Client", project.client],
    ["Services", project.services],
    ["Year", project.year],
  ];

  return (
    <dl
      data-reveal
      className="grid grid-cols-2 gap-x-8 gap-y-8 border-y border-cream/15 px-6 py-8 md:grid-cols-4 md:px-10"
    >
      {fields.map(([label, value]) => (
        <div key={label}>
          <dt className="text-xs uppercase tracking-[0.2em] text-cream/50">{label}</dt>
          <dd className="mt-2 text-base font-medium md:text-lg">{value}</dd>
        </div>
      ))}
    </dl>
  );
}