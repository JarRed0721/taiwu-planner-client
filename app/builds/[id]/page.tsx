import BuildPlanner from "@/app/builds/BuildPlanner";

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const buildId = Number(id);

  if (!Number.isInteger(buildId) || buildId < 1) {
    return <p role="alert">This build does not exist. 该配置不存在。</p>;
  }
  return <BuildPlanner key={buildId} buildId={buildId} />;
}
