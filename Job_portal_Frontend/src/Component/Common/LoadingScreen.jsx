import Logo from "./Logo";

/**
 * Auth resolve hone tak ka branded loader. Pehle yahan plain "Loading..."
 * text tha.
 */
function LoadingScreen({ label = "Loading..." }) {
  return (
    <div className="min-h-[60vh] flex flex-col items-center justify-center gap-6 p-10 animate-fadeIn">
      <div className="relative">
        <Logo
          to={null}
          variant="lockup"
          height="h-16"
          animate={false}
          className="animate-float"
        />
        {/* Logo ke peeche ghoomta hua ring */}
        <span className="absolute -inset-6 rounded-full border-2 border-dark/20 border-t-dark animate-spin" />
      </div>
      <p className="text-gray-600 tracking-wide">{label}</p>
    </div>
  );
}

export default LoadingScreen;
