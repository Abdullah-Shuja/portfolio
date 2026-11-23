// Role, Client, Services and Year on the left. `.swap` text slides during the transition.
export default function ProjectDetails({ project }) {
  const fields = [
    ["Role", project.role],
    ["Client", project.client],
    ["Services", project.services],
    ["Year", project.year],
  ];

  return (
    <div className="w-intro absolute left-6 top-[30%] z-10 hidden space-y-4 text-sm md:left-10 md:block">
      {fields.map(([label, value]) => (
        <div key={label}>
           <p className="text-xs uppercase tracking-[0.2em] text-cream/50">{label}</p>
          <div className="overflow-hidden">
            <p className="swap max-w-[260px] text-base font-medium text-cream md:text-lg">{value}</p>   
          </div>
        </div>
      ))}
    </div>
  );
}