"use client";

export default function DemoArtwork({
  variant = "dashboard",
  title = "",
  image = "",
}) {
  if (image) {
    return (
      <div className="os-artwork-frame">
        <img src={image} alt={title} className="os-artwork-img" />
      </div>
    );
  }

  return (
    <div className={`os-artwork-frame os-demo-${variant}`} aria-hidden="true">
      <div className="os-demo-chrome">
        <span className="os-demo-dots">
          <i />
          <i />
          <i />
        </span>
        <span className="os-demo-url">{variant}.app/preview</span>
      </div>
      {variant === "commerce" && (
        <div className="os-demo-body os-demo-grid">
          <div className="os-demo-hero-card">
            <div className="os-demo-pill">NEW COLLECTION</div>
            <div className="os-demo-bar w-70" />
            <div className="os-demo-bar w-45 muted" />
          </div>
          <div className="os-demo-mini-row">
            <div className="os-demo-tile" />
            <div className="os-demo-tile" />
            <div className="os-demo-tile accent" />
          </div>
        </div>
      )}
      {variant === "dashboard" && (
        <div className="os-demo-body os-demo-dash">
          <div className="os-demo-sidebar">
            <div className="os-demo-bar w-80" />
            <div className="os-demo-bar w-60 muted" />
            <div className="os-demo-bar w-70 muted" />
          </div>
          <div className="os-demo-main">
            <div className="os-demo-chart">
              <span style={{ height: "42%" }} />
              <span style={{ height: "68%" }} />
              <span style={{ height: "54%" }} />
              <span style={{ height: "86%" }} />
              <span style={{ height: "94%" }} />
            </div>
          </div>
        </div>
      )}
      {variant === "editorial" && (
        <div className="os-demo-body os-demo-editorial">
          <div className="os-demo-pill">EDITORIAL CMS</div>
          <div className="os-demo-bar w-85" />
          <div className="os-demo-bar w-65 muted" />
          <div className="os-demo-cols">
            <div className="os-demo-tile" />
            <div className="os-demo-tile" />
          </div>
        </div>
      )}
      {variant === "studio" && (
        <div className="os-demo-body os-demo-studio">
          <div className="os-demo-ring" />
          <div className="os-demo-bar w-60" />
          <div className="os-demo-bar w-40 muted" />
        </div>
      )}
    </div>
  );
}
