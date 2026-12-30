import LoadingState from "@/components/common/LoadingState";

export default function Loading() {
  return (
    <div className="bg-ink">
      <LoadingState fullPage label="Loading membership plans" />
    </div>
  );
}
