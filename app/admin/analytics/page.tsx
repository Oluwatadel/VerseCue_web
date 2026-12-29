import AnalyticsDashboard from "../components/AnalyticsDashboard";
import InstallationAnalytics from "../components/InstallationAnalytics";
export default function Analytics() {
  return (
    <>
      <AnalyticsDashboard />
      <div className="container-x pb-8">
        <InstallationAnalytics />
      </div>
    </>
  );
}
