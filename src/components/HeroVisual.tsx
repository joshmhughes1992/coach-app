export function HeroVisual() {
  return (
    <div className="hero-visual">
      <div className="visual-frame">
        <img
          className="training-image"
          src="https://images.unsplash.com/photo-1583454110551-21f2fa2afe61?auto=format&fit=crop&w=1200&q=85"
          alt="Athlete training with focus in a strength gym"
        />
        <div className="image-shade" />
        <div className="visual-topline">
          <span className="live-dot" />
          <span>MADE FOR YOUR MOMENTUM</span>
        </div>
        <div className="visual-caption">
          <span className="caption-kicker">TRAIN WITH INTENTION</span>
          <span className="caption-title">Earn every<br />stronger day.</span>
        </div>
        <div className="visual-index"><span>01</span> / 03</div>
      </div>
      <div className="visual-stamp" aria-hidden="true">
        <span>STRENGTH</span>
        <strong>+</strong>
        <span>CONSISTENCY</span>
      </div>
      <div className="visual-corner-mark" aria-hidden="true">SC<span>™</span></div>
    </div>
  )
}
