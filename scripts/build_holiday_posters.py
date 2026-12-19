import os
import base64
import subprocess

POSTERS_DIR = os.path.abspath('public/images/posters')
os.makedirs(POSTERS_DIR, exist_ok=True)


def to_base64(filepath: str) -> str:
    with open(filepath, 'rb') as f:
        data = f.read()
    ext = os.path.splitext(filepath)[1].lower()
    mime = 'image/png' if ext == '.png' else 'image/jpeg'
    return f"data:{mime};base64,{base64.b64encode(data).decode('utf-8')}"


logo_full = to_base64('public/images/logo-full.png')
suit_hero = to_base64('public/images/executive-three-piece-navy-ivory-waistcoat.jpeg')
suit_alt = to_base64('public/images/double-breasted-suit-navy.jpeg')
watch_img = to_base64('public/images/accessories/modernman-dress-watch.jpg')
perfume_img = to_base64('public/images/accessories/modern-man-savile-cedar-vetiver.jpg')
shirt_img = to_base64('public/images/shirts/modernman-shirt-navy-bengal-stripe.jpg')


def build_feed_html() -> str:
    """1080x1350 Multi-Layered Canva-Pro Editorial Christmas Poster."""
    return f'''<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Cinzel:wght@600;700;800&family=Cormorant+Garamond:ital,wght@0,600;0,700;1,600;1,700&family=Montserrat:wght@400;500;600;700;800&family=Playfair+Display:ital,wght@0,600;0,700;0,800;1,500;1,700&display=swap" rel="stylesheet">
<style>
  * {{ box-sizing: border-box; margin: 0; padding: 0; }}
  body {{
    width: 1080px;
    height: 1350px;
    position: relative;
    overflow: hidden;
    background: #14080C;
    font-family: 'Montserrat', sans-serif;
    color: #FFFFFF;
  }}

  /* LAYER 1: Rich Festive Crimson-Emerald-Obsidian Backdrop + Subtle Texture */
  .bg-base {{
    position: absolute;
    inset: 0;
    background:
      radial-gradient(circle at 18% 12%, rgba(165, 22, 34, 0.72) 0%, transparent 48%),
      radial-gradient(circle at 86% 24%, rgba(197, 160, 89, 0.25) 0%, transparent 42%),
      radial-gradient(circle at 75% 86%, rgba(10, 68, 48, 0.85) 0%, transparent 55%),
      linear-gradient(148deg, #4B0810 0%, #1C0A10 42%, #07291E 100%);
    z-index: 1;
  }}

  /* Subtle Diagonal Pinstripe Weave */
  .bg-weave {{
    position: absolute;
    inset: 0;
    background-image: repeating-linear-gradient(
      -45deg,
      rgba(255, 255, 255, 0.018) 0px,
      rgba(255, 255, 255, 0.018) 1px,
      transparent 1px,
      transparent 14px
    );
    z-index: 2;
  }}

  /* LAYER 2: Warm Ivory Editorial Panel (Left-Bottom Torn/Layered Card) */
  .ivory-layer {{
    position: absolute;
    top: 185px;
    left: 44px;
    width: 550px;
    height: 925px;
    background: linear-gradient(165deg, #FBF8F1 0%, #F3ECE0 100%);
    border-radius: 26px;
    box-shadow: 0 32px 70px rgba(0, 0, 0, 0.55), 0 0 0 1px rgba(212, 175, 55, 0.45);
    z-index: 4;
    padding: 38px 36px 34px 36px;
    color: #16162A;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
  }}

  /* Gold Foil Accent Corner on Ivory Card */
  .ivory-layer::before {{
    content: "";
    position: absolute;
    inset: 12px;
    border: 1.5px solid rgba(180, 142, 62, 0.35);
    border-radius: 18px;
    pointer-events: none;
  }}

  /* LAYER 3: Right Hero Suit Arch Frame (Cleanly framed, zero text overlap) */
  .suit-arch-wrap {{
    position: absolute;
    top: 165px;
    right: 44px;
    width: 448px;
    height: 605px;
    border-radius: 230px 230px 26px 26px;
    padding: 10px;
    background: linear-gradient(160deg, #F2D68A 0%, #B88A36 48%, #704E14 100%);
    box-shadow: -18px 28px 65px rgba(0, 0, 0, 0.65);
    z-index: 6;
  }}
  .suit-arch-inner {{
    width: 100%;
    height: 100%;
    border-radius: 222px 222px 18px 18px;
    overflow: hidden;
    position: relative;
    background: #0D1117;
  }}
  .suit-arch-inner img {{
    width: 100%;
    height: 100%;
    object-fit: cover;
    object-position: center top;
  }}
  .suit-arch-overlay {{
    position: absolute;
    inset: 0;
    background: linear-gradient(to top, rgba(10, 14, 24, 0.85) 0%, rgba(10, 14, 24, 0.12) 45%, transparent 100%);
  }}
  .suit-caption {{
    position: absolute;
    bottom: 64px;
    left: 24px;
    right: 24px;
    text-align: center;
  }}
  .suit-caption .tag {{
    display: inline-block;
    background: rgba(197, 160, 89, 0.92);
    color: #140B06;
    font-size: 10px;
    font-weight: 800;
    letter-spacing: 2.2px;
    padding: 5px 14px;
    border-radius: 999px;
    text-transform: uppercase;
    margin-bottom: 6px;
  }}
  .suit-caption p {{
    font-family: 'Playfair Display', serif;
    font-size: 20px;
    font-weight: 700;
    color: #FFFFFF;
  }}

  /* LAYER 4: Overlapping Tilted Polaroid Product Cards */
  .polaroids-cluster {{
    position: absolute;
    top: 735px;
    right: 40px;
    width: 470px;
    height: 365px;
    z-index: 8;
  }}
  .polaroid {{
    position: absolute;
    background: #FFFFFF;
    padding: 9px 9px 26px 9px;
    border-radius: 10px;
    box-shadow: 0 22px 45px rgba(0, 0, 0, 0.52);
    border: 1px solid rgba(212, 175, 55, 0.35);
  }}
  .polaroid img {{
    width: 100%;
    height: 155px;
    object-fit: cover;
    border-radius: 5px;
    display: block;
  }}
  .polaroid .p-title {{
    font-family: 'Playfair Display', serif;
    font-size: 14px;
    font-weight: 700;
    color: #18182F;
    text-align: center;
    margin-top: 8px;
  }}
  .polaroid .p-sub {{
    font-size: 9px;
    font-weight: 700;
    letter-spacing: 1.4px;
    color: #9A7422;
    text-align: center;
    text-transform: uppercase;
    margin-top: 2px;
  }}
  .p-watch {{
    width: 165px;
    top: 42px;
    left: 0px;
    transform: rotate(-7deg);
    z-index: 9;
  }}
  .p-perfume {{
    width: 172px;
    top: 0px;
    left: 148px;
    transform: rotate(2.5deg);
    z-index: 10;
  }}
  .p-shirt {{
    width: 165px;
    top: 52px;
    right: 0px;
    transform: rotate(7.5deg);
    z-index: 9;
  }}

  /* Gold Masking Tape Strips on Polaroids */
  .tape {{
    position: absolute;
    top: -10px;
    left: 50%;
    transform: translateX(-50%) rotate(-2deg);
    width: 56px;
    height: 18px;
    background: linear-gradient(90deg, rgba(226, 193, 114, 0.85), rgba(197, 160, 89, 0.92));
    box-shadow: 0 2px 6px rgba(0,0,0,0.2);
    border-radius: 2px;
  }}

  /* LAYER 5: Top Header Bar (Clean Logo Badge + Festive Ribbon) */
  .top-bar {{
    position: absolute;
    top: 42px;
    left: 44px;
    right: 44px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    z-index: 12;
  }}
  .logo-pill {{
    background: #FFFFFF;
    padding: 12px 24px;
    border-radius: 16px;
    box-shadow: 0 12px 30px rgba(0, 0, 0, 0.35), 0 0 0 2px rgba(212, 175, 55, 0.65);
    display: flex;
    align-items: center;
    gap: 14px;
  }}
  .logo-pill img {{
    height: 62px;
    width: auto;
    display: block;
  }}
  .festive-ribbon {{
    background: linear-gradient(135deg, #8F111D 0%, #5B0912 100%);
    border: 1.5px solid #E5C16C;
    padding: 12px 26px;
    border-radius: 999px;
    font-size: 13px;
    font-weight: 800;
    letter-spacing: 2.8px;
    color: #FCE9B8;
    text-transform: uppercase;
    box-shadow: 0 10px 26px rgba(0, 0, 0, 0.4);
  }}

  /* Typography inside Ivory Card */
  .eyebrow {{
    font-size: 12px;
    font-weight: 800;
    letter-spacing: 3.5px;
    color: #8F111D;
    text-transform: uppercase;
    margin-bottom: 10px;
  }}
  .main-title {{
    font-family: 'Playfair Display', serif;
    font-size: 56px;
    line-height: 1.03;
    font-weight: 800;
    color: #161830;
    margin-bottom: 14px;
  }}
  .main-title em {{
    font-style: italic;
    color: #A2781F;
  }}
  .lead-copy {{
    font-size: 15.5px;
    line-height: 1.55;
    color: #424557;
    font-weight: 500;
    max-width: 460px;
  }}
  .atelier-highlights {{
    display: flex;
    flex-direction: column;
    gap: 10px;
    margin: 18px 0 8px 0;
    padding: 14px 16px;
    background: rgba(162, 120, 31, 0.08);
    border-left: 3px solid #A2781F;
    border-radius: 0 12px 12px 0;
  }}
  .atelier-highlight-item {{
    display: flex;
    align-items: center;
    gap: 10px;
    font-size: 13.5px;
    font-weight: 600;
    color: #1C1F38;
  }}
  .atelier-highlight-dot {{
    width: 7px;
    height: 7px;
    border-radius: 50%;
    background: #8F111D;
    flex-shrink: 0;
  }}

  /* Gift Certificates Ticket Box inside Ivory Card */
  .voucher-ticket {{
    background: #14182D;
    border-radius: 16px;
    padding: 20px 22px;
    color: #FFFFFF;
    border: 1.5px solid #C9A24D;
    box-shadow: 0 14px 30px rgba(20, 24, 45, 0.25);
  }}
  .voucher-ticket-head {{
    display: flex;
    align-items: center;
    justify-content: space-between;
    border-bottom: 1px dashed rgba(229, 193, 108, 0.4);
    padding-bottom: 10px;
    margin-bottom: 12px;
  }}
  .voucher-ticket-head span {{
    font-family: 'Cinzel', serif;
    font-size: 14px;
    font-weight: 700;
    letter-spacing: 2px;
    color: #F2D68A;
  }}
  .voucher-ticket-head small {{
    font-size: 10px;
    font-weight: 700;
    letter-spacing: 1.4px;
    color: #9EE6C4;
    text-transform: uppercase;
  }}
  .tier-row {{
    display: flex;
    justify-content: space-between;
    align-items: baseline;
    padding: 6px 0;
    border-bottom: 1px solid rgba(255, 255, 255, 0.08);
  }}
  .tier-row:last-child {{ border-bottom: none; }}
  .tier-name {{
    font-size: 13.5px;
    font-weight: 700;
    color: #FFFFFF;
  }}
  .tier-desc {{
    display: block;
    font-size: 10.5px;
    color: #CBD5E1;
    font-weight: 400;
  }}
  .tier-price {{
    font-family: 'Cinzel', serif;
    font-size: 15px;
    font-weight: 800;
    color: #F2D68A;
    white-space: nowrap;
    margin-left: 12px;
  }}

  /* LAYER 6: Bottom Glass Footer Banner */
  .bottom-banner {{
    position: absolute;
    bottom: 40px;
    left: 44px;
    right: 44px;
    background: linear-gradient(135deg, rgba(11, 56, 40, 0.94) 0%, rgba(16, 22, 42, 0.96) 100%);
    border: 1.5px solid rgba(229, 193, 108, 0.72);
    border-radius: 20px;
    padding: 20px 30px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    box-shadow: 0 22px 50px rgba(0, 0, 0, 0.55);
    z-index: 12;
  }}
  .delivery-callout h3 {{
    font-family: 'Cinzel', serif;
    font-size: 18px;
    font-weight: 700;
    color: #F7DF9C;
    letter-spacing: 1.5px;
    margin-bottom: 4px;
  }}
  .delivery-callout p {{
    font-size: 13.5px;
    color: #E2E8F0;
    font-weight: 500;
  }}
  .delivery-callout strong {{
    color: #FFFFFF;
  }}
  .contact-stack {{
    text-align: right;
  }}
  .contact-stack .phone {{
    font-size: 17px;
    font-weight: 800;
    color: #F7DF9C;
    letter-spacing: 0.5px;
  }}
  .contact-stack .loc {{
    font-size: 12px;
    color: #CBD5E1;
    margin-top: 3px;
  }}

  /* Decorative Pine & Snowflakes */
  .flake {{
    position: absolute;
    color: rgba(255, 255, 255, 0.85);
    text-shadow: 0 2px 10px rgba(0,0,0,0.45);
    z-index: 15;
    pointer-events: none;
  }}
  .gold-dot {{
    position: absolute;
    border-radius: 50%;
    background: radial-gradient(circle, #FCE9B8 0%, #C5A059 70%, transparent 100%);
    z-index: 3;
  }}
</style>
</head>
<body>
  <div class="bg-base"></div>
  <div class="bg-weave"></div>

  <!-- Soft Gold Bokeh Orbs -->
  <div class="gold-dot" style="width:14px;height:14px;top:140px;left:520px;opacity:0.7;"></div>
  <div class="gold-dot" style="width:22px;height:22px;top:210px;left:430px;opacity:0.45;"></div>
  <div class="gold-dot" style="width:12px;height:12px;top:1050px;left:85px;opacity:0.6;"></div>
  <div class="gold-dot" style="width:18px;height:18px;top:1120px;left:530px;opacity:0.5;"></div>

  <!-- Top Header -->
  <div class="top-bar">
    <div class="logo-pill">
      <img src="{logo_full}" alt="Modern Man Kenya">
    </div>
    <div class="festive-ribbon">&#10052; Christmas &amp; New Year Edit</div>
  </div>

  <!-- Ivory Editorial Card (Layer 2) -->
  <div class="ivory-layer">
    <div>
      <div class="eyebrow">Merry Christmas &amp; Happy New Year</div>
      <h1 class="main-title">The Holiday<br><em>Gift &amp; Suit</em> Edit</h1>
      <p class="lead-copy">
        From bespoke three-piece commissions to luxury gift certificates, watches, fine fragrances &amp; Egyptian cotton shirts — curated in Nairobi.
      </p>
      <div class="atelier-highlights">
        <div class="atelier-highlight-item">
          <span class="atelier-highlight-dot"></span>
          <span>Bespoke Measurements &amp; Private Atelier Fittings</span>
        </div>
        <div class="atelier-highlight-item">
          <span class="atelier-highlight-dot"></span>
          <span>Signature Gift Box &amp; Festive Wrapping Included</span>
        </div>
        <div class="atelier-highlight-item">
          <span class="atelier-highlight-dot"></span>
          <span>Instant Online Gift Certificate &amp; Official Receipt</span>
        </div>
      </div>
    </div>

    <div class="voucher-ticket">
      <div class="voucher-ticket-head">
        <span>GIFT CERTIFICATES</span>
        <small>Online Instant Issue</small>
      </div>
      <div class="tier-row">
        <div>
          <span class="tier-name">Signature Shirt Duo</span>
          <span class="tier-desc">2 Tailored Official Egyptian Cotton Shirts</span>
        </div>
        <div class="tier-price">KES 20,000</div>
      </div>
      <div class="tier-row">
        <div>
          <span class="tier-name">Tailored Cashmere Blazer</span>
          <span class="tier-desc">Custom Cashmere-Blend Cut to Measure</span>
        </div>
        <div class="tier-price">KES 35,000</div>
      </div>
      <div class="tier-row">
        <div>
          <span class="tier-name">Complete 2-Pc Suit Package</span>
          <span class="tier-desc">Full Kit: Suit + Shirt + Silk Tie + Leather Shoes</span>
        </div>
        <div class="tier-price">KES 50,000</div>
      </div>
      <div class="tier-row">
        <div>
          <span class="tier-name">Grand 3-Pc Suit Package</span>
          <span class="tier-desc">Full Kit: 3-Pc Suit + Shirt + Tie + Pocket Sq + Shoes</span>
        </div>
        <div class="tier-price">KES 75,000</div>
      </div>
    </div>
  </div>

  <!-- Right Overlapping Arched Suit Photo (Layer 3) -->
  <div class="suit-arch-wrap">
    <div class="suit-arch-inner">
      <img src="{suit_hero}" alt="Executive Three-Piece Suit">
      <div class="suit-arch-overlay"></div>
      <div class="suit-caption">
        <span class="tag">Signature Tailoring</span>
        <p>Executive Three-Piece</p>
      </div>
    </div>
  </div>

  <!-- Overlapping Polaroid Product Cluster (Layer 4) -->
  <div class="polaroids-cluster">
    <div class="polaroid p-watch">
      <div class="tape"></div>
      <img src="{watch_img}" alt="Luxury Watch">
      <div class="p-title">Timepieces</div>
      <div class="p-sub">Gift Box Ready</div>
    </div>
    <div class="polaroid p-perfume">
      <div class="tape"></div>
      <img src="{perfume_img}" alt="Fine Fragrance">
      <div class="p-title">Fine Parfums</div>
      <div class="p-sub">Extrait de Parfum</div>
    </div>
    <div class="polaroid p-shirt">
      <div class="tape"></div>
      <img src="{shirt_img}" alt="Official Shirts">
      <div class="p-title">Official Shirts</div>
      <div class="p-sub">Egyptian Cotton</div>
    </div>
  </div>

  <!-- Bottom Action Bar (Layer 6) -->
  <div class="bottom-banner">
    <div class="delivery-callout">
      <h3>COMPLIMENTARY SAME-DAY NAIROBI DELIVERY</h3>
      <p>Order online in 60s at <strong>www.modernmanke.com</strong> &bull; M-Pesa &amp; Card Accepted</p>
    </div>
    <div class="contact-stack">
      <div class="phone">+254 114 122 510</div>
      <div class="loc">Trust Mansion, 1st Flr &bull; Tubman Rd, Nairobi</div>
    </div>
  </div>

  <!-- Crystalline Snowflakes -->
  <div class="flake" style="top:145px;left:36px;font-size:28px;">&#10052;</div>
  <div class="flake" style="top:210px;right:24px;font-size:32px;color:#F7DF9C;">&#10052;</div>
  <div class="flake" style="top:1025px;left:32px;font-size:26px;">&#10052;</div>
  <div class="flake" style="top:740px;left:618px;font-size:24px;color:#F7DF9C;">&#10052;</div>
</body>
</html>'''


def build_story_html() -> str:
    """1080x1920 Multi-Layered Canva-Pro Vertical Story Poster."""
    return f'''<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Cinzel:wght@600;700;800&family=Montserrat:wght@400;500;600;700;800&family=Playfair+Display:ital,wght@0,600;0,700;0,800;1,500;1,700&display=swap" rel="stylesheet">
<style>
  * {{ box-sizing: border-box; margin: 0; padding: 0; }}
  body {{
    width: 1080px;
    height: 1920px;
    position: relative;
    overflow: hidden;
    background: #14080C;
    font-family: 'Montserrat', sans-serif;
    color: #FFFFFF;
  }}

  .bg-base {{
    position: absolute;
    inset: 0;
    background:
      radial-gradient(circle at 20% 8%, rgba(165, 22, 34, 0.72) 0%, transparent 45%),
      radial-gradient(circle at 80% 88%, rgba(10, 68, 48, 0.88) 0%, transparent 50%),
      linear-gradient(160deg, #4B0810 0%, #1C0A10 45%, #07291E 100%);
    z-index: 1;
  }}

  /* Top Hero Suit Photo Panel */
  .hero-photo-panel {{
    position: absolute;
    top: 165px;
    left: 48px;
    right: 48px;
    height: 620px;
    border-radius: 30px;
    padding: 8px;
    background: linear-gradient(135deg, #F2D68A, #A87C28);
    box-shadow: 0 30px 70px rgba(0,0,0,0.6);
    z-index: 3;
  }}
  .hero-photo-inner {{
    width: 100%;
    height: 100%;
    border-radius: 24px;
    overflow: hidden;
    position: relative;
  }}
  .hero-photo-inner img {{
    width: 100%;
    height: 100%;
    object-fit: cover;
    object-position: center top;
  }}
  .hero-photo-fade {{
    position: absolute;
    inset: 0;
    background: linear-gradient(to top, rgba(16, 12, 16, 0.88) 0%, rgba(16, 12, 16, 0.15) 55%, transparent 100%);
  }}
  .hero-headline {{
    position: absolute;
    bottom: 34px;
    left: 36px;
    right: 36px;
  }}
  .hero-headline .eyebrow {{
    font-size: 13px;
    font-weight: 800;
    letter-spacing: 3.5px;
    color: #F7DF9C;
    text-transform: uppercase;
    margin-bottom: 8px;
  }}
  .hero-headline h1 {{
    font-family: 'Playfair Display', serif;
    font-size: 64px;
    line-height: 1.04;
    font-weight: 800;
  }}
  .hero-headline h1 em {{
    font-style: italic;
    color: #F7DF9C;
  }}

  /* Top Header */
  .top-bar {{
    position: absolute;
    top: 44px;
    left: 48px;
    right: 48px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    z-index: 10;
  }}
  .logo-pill {{
    background: #FFFFFF;
    padding: 12px 24px;
    border-radius: 16px;
    box-shadow: 0 10px 28px rgba(0, 0, 0, 0.38), 0 0 0 2px #D4AF37;
  }}
  .logo-pill img {{ height: 60px; display: block; }}
  .festive-ribbon {{
    background: linear-gradient(135deg, #8F111D, #5B0912);
    border: 1.5px solid #E5C16C;
    padding: 12px 24px;
    border-radius: 999px;
    font-size: 13px;
    font-weight: 800;
    letter-spacing: 2.5px;
    color: #FCE9B8;
    text-transform: uppercase;
  }}

  /* Middle Staggered Polaroid Row */
  .polaroids-row {{
    position: absolute;
    top: 745px;
    left: 48px;
    right: 48px;
    height: 360px;
    z-index: 6;
  }}
  .polaroid {{
    position: absolute;
    width: 300px;
    background: #FFFFFF;
    padding: 12px 12px 28px 12px;
    border-radius: 12px;
    box-shadow: 0 24px 50px rgba(0,0,0,0.55);
    border: 1px solid rgba(212, 175, 55, 0.45);
  }}
  .polaroid img {{
    width: 100%;
    height: 245px;
    object-fit: cover;
    border-radius: 6px;
    display: block;
  }}
  .polaroid .p-title {{
    font-family: 'Playfair Display', serif;
    font-size: 20px;
    font-weight: 700;
    color: #161830;
    text-align: center;
    margin-top: 10px;
  }}
  .polaroid .p-sub {{
    font-size: 11px;
    font-weight: 700;
    letter-spacing: 1.6px;
    color: #9A7422;
    text-align: center;
    text-transform: uppercase;
    margin-top: 3px;
  }}
  .p-left {{ left: 0; top: 24px; transform: rotate(-4deg); }}
  .p-mid {{ left: 342px; top: 0; transform: rotate(1.5deg); z-index: 8; }}
  .p-right {{ right: 0; top: 28px; transform: rotate(4.5deg); }}

  /* Ivory Gift Certificate Card */
  .ivory-vouchers {{
    position: absolute;
    top: 1140px;
    left: 48px;
    right: 48px;
    background: linear-gradient(165deg, #FBF8F1 0%, #F2EAE0 100%);
    border-radius: 26px;
    padding: 34px 38px;
    color: #161830;
    box-shadow: 0 28px 65px rgba(0,0,0,0.55), 0 0 0 2px rgba(212, 175, 55, 0.6);
    z-index: 5;
  }}
  .v-head {{
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 18px;
    border-bottom: 1.5px solid rgba(162, 120, 31, 0.3);
    padding-bottom: 12px;
  }}
  .v-head h2 {{
    font-family: 'Cinzel', serif;
    font-size: 24px;
    font-weight: 800;
    color: #161830;
    letter-spacing: 1.8px;
  }}
  .v-head span {{
    background: #8F111D;
    color: #FCE9B8;
    font-size: 11px;
    font-weight: 800;
    letter-spacing: 1.8px;
    padding: 6px 14px;
    border-radius: 999px;
    text-transform: uppercase;
  }}
  .v-item {{
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 12px 0;
    border-bottom: 1px dashed rgba(22, 24, 48, 0.16);
  }}
  .v-item:last-child {{ border-bottom: none; }}
  .v-item strong {{
    display: block;
    font-size: 19px;
    font-weight: 800;
    color: #161830;
  }}
  .v-item small {{
    font-size: 13.5px;
    color: #4B5563;
    font-weight: 500;
  }}
  .v-price {{
    font-family: 'Cinzel', serif;
    font-size: 22px;
    font-weight: 800;
    color: #8F111D;
    white-space: nowrap;
  }}

  /* Bottom Footer CTA */
  .bottom-cta {{
    position: absolute;
    bottom: 48px;
    left: 48px;
    right: 48px;
    background: linear-gradient(135deg, rgba(11, 56, 40, 0.96), rgba(16, 22, 42, 0.98));
    border: 2px solid #E5C16C;
    border-radius: 22px;
    padding: 26px 34px;
    text-align: center;
    z-index: 10;
    box-shadow: 0 22px 50px rgba(0,0,0,0.55);
  }}
  .bottom-cta h3 {{
    font-family: 'Cinzel', serif;
    font-size: 22px;
    color: #F7DF9C;
    letter-spacing: 2px;
    margin-bottom: 8px;
  }}
  .bottom-cta p {{
    font-size: 16px;
    color: #E2E8F0;
    margin-bottom: 10px;
  }}
  .bottom-cta .meta {{
    font-size: 15px;
    font-weight: 700;
    color: #FFFFFF;
  }}
</style>
</head>
<body>
  <div class="bg-base"></div>

  <div class="top-bar">
    <div class="logo-pill"><img src="{logo_full}" alt="Modern Man Kenya"></div>
    <div class="festive-ribbon">&#10052; Holiday Edition</div>
  </div>

  <div class="hero-photo-panel">
    <div class="hero-photo-inner">
      <img src="{suit_alt}" alt="Bespoke Navy Suit">
      <div class="hero-photo-fade"></div>
      <div class="hero-headline">
        <div class="eyebrow">Merry Christmas &amp; Happy New Year</div>
        <h1>The Holiday<br><em>Gift &amp; Suit</em> Edit</h1>
      </div>
    </div>
  </div>

  <div class="polaroids-row">
    <div class="polaroid p-left">
      <img src="{watch_img}" alt="Luxury Watch">
      <div class="p-title">Luxury Watches</div>
      <div class="p-sub">Presentation Box</div>
    </div>
    <div class="polaroid p-mid">
      <img src="{perfume_img}" alt="Fine Fragrance">
      <div class="p-title">Fine Parfums</div>
      <div class="p-sub">Extrait de Parfum</div>
    </div>
    <div class="polaroid p-right">
      <img src="{shirt_img}" alt="Official Shirts">
      <div class="p-title">Official Shirts</div>
      <div class="p-sub">Egyptian Cotton</div>
    </div>
  </div>

  <div class="ivory-vouchers">
    <div class="v-head">
      <h2>OFFICIAL GIFT CERTIFICATES</h2>
      <span>M-Pesa &amp; Card</span>
    </div>
    <div class="v-item">
      <div><strong>Signature Shirt Duo (2 Shirts)</strong><small>Two tailored Egyptian cotton official shirts</small></div>
      <div class="v-price">KES 20,000</div>
    </div>
    <div class="v-item">
      <div><strong>Tailored Cashmere Blazer</strong><small>Custom cashmere-blend blazer tailored to measure</small></div>
      <div class="v-price">KES 35,000</div>
    </div>
    <div class="v-item">
      <div><strong>Complete 2-Piece Made-to-Measure</strong><small>Full Kit: 2-Pc Suit, Shirt, Silk Tie &amp; Leather Shoes</small></div>
      <div class="v-price">KES 50,000</div>
    </div>
    <div class="v-item">
      <div><strong>Grand 3-Piece Made-to-Measure</strong><small>Full Kit: 3-Pc Suit, Shirt, Tie, Pocket Sq &amp; Shoes</small></div>
      <div class="v-price">KES 75,000</div>
    </div>
  </div>

  <div class="bottom-cta">
    <h3>COMPLIMENTARY SAME-DAY NAIROBI DELIVERY</h3>
    <p>Order online in 60 seconds at <strong>www.modernmanke.com</strong></p>
    <div class="meta">Trust Mansion, 1st Flr &bull; Tubman Rd &nbsp;|&nbsp; +254 114 122 510</div>
  </div>
</body>
</html>'''


def render_poster(html_content: str, out_name: str, width: int, height: int):
    html_path = os.path.join(POSTERS_DIR, out_name.replace('.png', '.html'))
    png_path = os.path.join(POSTERS_DIR, out_name)

    with open(html_path, 'w', encoding='utf-8') as f:
        f.write(html_content)

    browser_exe = r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"
    if not os.path.exists(browser_exe):
        browser_exe = r"C:\Program Files\Google\Chrome\Application\chrome.exe"

    file_url = "file:///" + html_path.replace(os.sep, "/")
    cmd = [
        browser_exe,
        "--headless",
        "--disable-gpu",
        f"--window-size={width},{height}",
        "--force-device-scale-factor=1",
        "--hide-scrollbars",
        "--allow-file-access-from-files",
        f"--screenshot={png_path}",
        file_url,
    ]
    subprocess.run(cmd, check=True)
    size_kb = os.path.getsize(png_path) / 1024
    print(f"Rendered {out_name} ({size_kb:.1f} KB)")


if __name__ == '__main__':
    render_poster(build_feed_html(), 'holiday-gift-edit-feed.png', 1080, 1350)
    render_poster(build_story_html(), 'holiday-gift-edit-story.png', 1080, 1920)
    print("Done rendering Canva-style multi-layered posters!")
