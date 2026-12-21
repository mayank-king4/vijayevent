import fs from 'node:fs';
import path from 'node:path';
import { env } from '../config/env.js';
import { queryOne, execute } from './database.js';
import { hashPassword } from '../utils/crypto.js';

function ensurePlaceholderAssets() {
  const placeholderDir = path.join(env.UPLOAD_DIR, 'placeholders');
  if (!fs.existsSync(placeholderDir)) {
    fs.mkdirSync(placeholderDir, { recursive: true });
  }

  const assets = [
    {
      filename: 'hero-grand-entry.svg',
      title: 'Grand Wedding Entry',
      subtitle: 'Replace via Admin → Media Library',
      accent: '#C9A24D',
      bg1: '#141417',
      bg2: '#231D16'
    },
    {
      filename: 'service-grand-entry.svg',
      title: 'Royal Bridal & Groom Entry',
      subtitle: 'Editable Service Cover',
      accent: '#C9A24D',
      bg1: '#1A1817',
      bg2: '#2B241A'
    },
    {
      filename: 'service-fog-effects.svg',
      title: 'Low-Lying Cloud & Fog Effects',
      subtitle: 'Editable Service Cover',
      accent: '#D4B46A',
      bg1: '#15181C',
      bg2: '#222831'
    },
    {
      filename: 'service-fireworks.svg',
      title: 'Cold Pyro & Fireworks Display',
      subtitle: 'Editable Service Cover',
      accent: '#E09F3E',
      bg1: '#181414',
      bg2: '#2F1F18'
    },
    {
      filename: 'service-stage-effects.svg',
      title: 'Synchronized Stage Effects',
      subtitle: 'Editable Service Cover',
      accent: '#C9A24D',
      bg1: '#17171B',
      bg2: '#26232D'
    },
    {
      filename: 'service-special-entry.svg',
      title: 'Special Entry Productions',
      subtitle: 'Editable Service Cover',
      accent: '#C9A24D',
      bg1: '#191614',
      bg2: '#2D241C'
    },
    {
      filename: 'service-lighting.svg',
      title: 'Architectural & Event Lighting',
      subtitle: 'Editable Service Cover',
      accent: '#D8B768',
      bg1: '#14161A',
      bg2: '#222630'
    },
    {
      filename: 'team-placeholder.svg',
      title: 'Team Member Portrait',
      subtitle: 'Upload Photo in Admin → Team',
      accent: '#C9A24D',
      bg1: '#1C1C20',
      bg2: '#2A2722'
    }
  ];

  for (const item of assets) {
    const target = path.join(placeholderDir, item.filename);
    if (!fs.existsSync(target)) {
      const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 800" width="1200" height="800">
  <defs>
    <linearGradient id="g" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="${item.bg1}" />
      <stop offset="100%" stop-color="${item.bg2}" />
    </linearGradient>
    <radialGradient id="glow" cx="50%" cy="42%" r="48%">
      <stop offset="0%" stop-color="${item.accent}" stop-opacity="0.28" />
      <stop offset="100%" stop-color="${item.accent}" stop-opacity="0" />
    </radialGradient>
  </defs>
  <rect width="1200" height="800" fill="url(#g)" />
  <rect width="1200" height="800" fill="url(#glow)" />
  <rect x="44" y="44" width="1112" height="712" fill="none" stroke="${item.accent}" stroke-opacity="0.32" stroke-width="1.5" />
  <circle cx="600" cy="310" r="95" fill="none" stroke="${item.accent}" stroke-opacity="0.45" stroke-width="1.2" />
  <circle cx="600" cy="310" r="120" fill="none" stroke="${item.accent}" stroke-opacity="0.2" stroke-dasharray="4 8" stroke-width="1.2" />
  <text x="600" y="318" text-anchor="middle" fill="${item.accent}" font-family="Georgia, serif" font-size="28" letter-spacing="8">VIJAY EVENT</text>
  <text x="600" y="485" text-anchor="middle" fill="#F6F1E7" font-family="Georgia, serif" font-size="38" letter-spacing="1">${item.title}</text>
  <text x="600" y="532" text-anchor="middle" fill="#B9B0A2" font-family="Arial, sans-serif" font-size="18" letter-spacing="2">${item.subtitle}</text>
</svg>`;
      fs.writeFileSync(target, svg, 'utf8');
    }
  }
}

function upsertSetting(key, value, category) {
  const existing = queryOne('SELECT key FROM site_settings WHERE key = ?', [key]);
  if (!existing) {
    const json = JSON.stringify(value);
    execute(
      `INSERT INTO site_settings (key, value_json, draft_json, category) VALUES (?, ?, ?, ?)`,
      [key, json, json, category]
    );
  }
}

export function seedDatabase() {
  ensurePlaceholderAssets();

  // 1. Default Admin User (no public registration)
  const adminExists = queryOne('SELECT id FROM admin_users LIMIT 1');
  if (!adminExists) {
    execute(
      `INSERT INTO admin_users (username, email, full_name, mobile_number, password_hash, role)
       VALUES (?, ?, ?, ?, ?, 'super_admin')`,
      [
        env.DEFAULT_ADMIN_USERNAME,
        env.DEFAULT_ADMIN_EMAIL,
        'Vijay Event Administrator',
        env.DEFAULT_ADMIN_MOBILE,
        hashPassword(env.DEFAULT_ADMIN_PASSWORD)
      ]
    );
  }

  // 2. Site Settings (all editable in CMS)
  upsertSetting('whatsapp', {
    enabled: true,
    number: '919000000000',
    displayNumber: '+91 90000 00000 (Editable Placeholder)',
    defaultMessage: 'Hello Vijay Event, I am interested in your wedding entry and event services. Please share the details.',
    buttonLabel: 'WhatsApp Enquiry'
  }, 'whatsapp');

  upsertSetting('contact', {
    businessName: 'VIJAY EVENT',
    phone: '+91 90000 00000 (Editable Placeholder)',
    whatsapp: '+91 90000 00000 (Editable Placeholder)',
    email: 'contact@vijayevent.in (Editable Placeholder)',
    address: 'Editable Business Address, Jaipur / Rajasthan, India',
    serviceRegion: 'Serving Weddings & Celebrations Across Rajasthan (Jaipur, Udaipur, Jodhpur, Kota, Ajmer, Bikaner, Pushkar & Nearby Regions)',
    workingHours: 'Monday – Sunday: 9:00 AM – 9:00 PM (Editable)'
  }, 'contact');

  upsertSetting('header', {
    brandName: 'VIJAY EVENT',
    tagline: 'Wedding Entries & Event Effects',
    logoUrl: '',
    ctaLabel: 'Book Consultation',
    ctaPath: '/booking',
    showCta: true
  }, 'header');

  upsertSetting('footer', {
    brandDescription: 'VIJAY EVENT designs grand wedding entries, atmospheric fog, cold pyrotechnics, and synchronized stage effects for celebrations across Rajasthan.',
    copyrightText: 'VIJAY EVENT. All rights reserved.',
    legalNotice: 'All pyrotechnic and special effects deployments are subject to venue approval, local authority permissions, and on-site safety clearance.',
    showSocialLinks: true
  }, 'footer');

  upsertSetting('appearance', {
    primaryColor: '#18181B',
    accentColor: '#C9A24D',
    backgroundColor: '#FAF7F2',
    surfaceColor: '#FFFFFF',
    textColor: '#1E1D1B',
    headingFont: 'Cormorant Garamond',
    bodyFont: 'Plus Jakarta Sans'
  }, 'appearance');

  upsertSetting('seo_global', {
    siteTitle: 'VIJAY EVENT | Wedding Grand Entries & Event Effects in Rajasthan',
    metaDescription: 'VIJAY EVENT specializes in grand wedding entries, low-fog effects, cold pyro fireworks, stage effects, and bespoke event lighting across Rajasthan, India.',
    keywords: 'wedding entry rajasthan, cold pyro wedding jaipur, fog machine wedding entry, vijay event, wedding special effects udaipur jodhpur',
    ogImage: '/uploads/placeholders/hero-grand-entry.svg'
  }, 'seo');

  upsertSetting('security', {
    sessionTimeoutHours: 12,
    requireStrongPassword: true,
    maintenanceMode: false
  }, 'security');

  // 3. Navigation Items
  const navExists = queryOne('SELECT id FROM nav_items LIMIT 1');
  if (!navExists) {
    const headerNav = [
      { label: 'Home', path: '/', sort: 1 },
      { label: 'About Us', path: '/about', sort: 2 },
      { label: 'Services', path: '/services', sort: 3 },
      { label: 'Gallery', path: '/gallery', sort: 4 },
      { label: 'Our Team', path: '/team', sort: 5 },
      { label: 'Enquiry & Booking', path: '/booking', sort: 6 },
      { label: 'Contact', path: '/contact', sort: 7 }
    ];
    for (const n of headerNav) {
      execute(
        `INSERT INTO nav_items (label, path, location, is_external, is_visible, sort_order) VALUES (?, ?, 'header', 0, 1, ?)`,
        [n.label, n.path, n.sort]
      );
      execute(
        `INSERT INTO nav_items (label, path, location, is_external, is_visible, sort_order) VALUES (?, ?, 'footer', 0, 1, ?)`,
        [n.label, n.path, n.sort]
      );
    }
  }

  // 4. Social Links
  const socialExists = queryOne('SELECT id FROM social_links LIMIT 1');
  if (!socialExists) {
    const socials = [
      { platform: 'Instagram', label: 'Instagram', url: 'https://instagram.com/vijayevent-placeholder', sort: 1 },
      { platform: 'YouTube', label: 'YouTube', url: 'https://youtube.com/@vijayevent-placeholder', sort: 2 },
      { platform: 'Facebook', label: 'Facebook', url: 'https://facebook.com/vijayevent-placeholder', sort: 3 }
    ];
    for (const s of socials) {
      execute(
        `INSERT INTO social_links (platform, label, url, is_visible, sort_order) VALUES (?, ?, ?, 1, ?)`,
        [s.platform, s.label, s.url, s.sort]
      );
    }
  }

  // 5. Pages & Sections
  const homeExists = queryOne("SELECT id FROM pages WHERE slug = 'home'");
  if (!homeExists) {
    const pagesData = [
      {
        slug: 'home',
        title: 'Home',
        seo_title: 'VIJAY EVENT',
        seo_description: 'Creating unforgettable wedding entries and spectacular event experiences across Rajasthan with extraordinary effects.'
      },
      {
        slug: 'about',
        title: 'About Us',
        seo_title: 'About VIJAY EVENT | Wedding Production Across Rajasthan',
        seo_description: 'Learn about VIJAY EVENT, our vision, mission, and dedicated wedding entry and special effects production across Rajasthan.'
      },
      {
        slug: 'services',
        title: 'Our Services',
        seo_title: 'Our Services | Wedding Entries, Fog, Pyro & Stage Effects | VIJAY EVENT',
        seo_description: 'Explore Grand Wedding Entry, Fog Machine Effects, Fireworks & Pyrotechnics, Stage Effects, and Event Lighting by VIJAY EVENT.'
      },
      {
        slug: 'gallery',
        title: 'Gallery',
        seo_title: 'Event Gallery | Photos & Videos | VIJAY EVENT',
        seo_description: 'Browse our curated wedding entry photography and special effects production videos.'
      },
      {
        slug: 'team',
        title: 'Our Team',
        seo_title: 'Our Production Team | VIJAY EVENT',
        seo_description: 'Meet the technical directors, effects coordinators, and production specialists behind VIJAY EVENT.'
      },
      {
        slug: 'booking',
        title: 'Enquiry & Booking',
        seo_title: 'Enquiry & Booking Request | VIJAY EVENT',
        seo_description: 'Submit your wedding entry or special effects enquiry for Jaipur, Udaipur, Jodhpur, and across Rajasthan.'
      },
      {
        slug: 'contact',
        title: 'Contact Us',
        seo_title: 'Contact VIJAY EVENT | Rajasthan Event Production',
        seo_description: 'Reach VIJAY EVENT by phone, WhatsApp, email, or enquiry form.'
      }
    ];

    for (const p of pagesData) {
      execute(
        `INSERT INTO pages (slug, title, seo_title, seo_description, og_image, is_published) VALUES (?, ?, ?, ?, '/uploads/placeholders/hero-grand-entry.svg', 1)`,
        [p.slug, p.title, p.seo_title, p.seo_description]
      );
    }

    const homePage = queryOne("SELECT id FROM pages WHERE slug = 'home'");
    const aboutPage = queryOne("SELECT id FROM pages WHERE slug = 'about'");

    const homeSections = [
      {
        section_key: 'hero',
        layout_type: 'hero',
        title: 'Make Every Entry A Grand Celebration',
        subtitle: 'Creating unforgettable wedding entries and spectacular event experiences with extraordinary effects.',
        sort_order: 1,
        content: {
          eyebrow: 'RAJASTHAN WEDDING & EVENT PRODUCTION',
          intro: 'From royal heritage palaces in Udaipur and Jaipur to grand open-air lawns across Rajasthan, VIJAY EVENT choreographs precision entries, atmospheric low fog, cold pyrotechnics, and stage effects.',
          mediaType: 'image',
          mediaUrl: '/uploads/placeholders/hero-grand-entry.svg',
          primaryBtnLabel: 'Explore Services',
          primaryBtnLink: '/services',
          whatsappBtnLabel: 'WhatsApp Enquiry'
        }
      },
      {
        section_key: 'featured_services',
        layout_type: 'featured_services',
        title: 'Signature Event Productions',
        subtitle: 'Thoughtfully engineered special effects tailored to your venue, music cue, and celebration flow.',
        sort_order: 2,
        content: {
          eyebrow: 'CURATED CAPABILITIES',
          ctaLabel: 'View All Services',
          ctaLink: '/services'
        }
      },
      {
        section_key: 'selected_gallery',
        layout_type: 'gallery_preview',
        title: 'Selected Moments & Productions',
        subtitle: 'Replace these editable placeholders with your real event photography and showreels from the Admin Gallery.',
        sort_order: 3,
        content: {
          eyebrow: 'PORTFOLIO SHOWCASE',
          ctaLabel: 'Open Full Gallery',
          ctaLink: '/gallery'
        }
      },
      {
        section_key: 'why_choose_us',
        layout_type: 'why_choose_us',
        title: 'Why Families & Planners Choose VIJAY EVENT',
        subtitle: 'Disciplined execution, venue-first safety planning, and calm coordination on the day that matters most.',
        sort_order: 4,
        content: {
          eyebrow: 'THE VIJAY EVENT STANDARD',
          points: [
            {
              title: 'Cue-Synchronized Execution',
              description: 'Every fog release, spark fountain, and lighting cue is timed to your music track and choreographer cues.'
            },
            {
              title: 'Venue & Safety Coordination',
              description: 'We inspect venue layout, ceiling clearances, wind direction, and power load before deployment.'
            },
            {
              title: 'Rajasthan-Wide Mobility',
              description: 'Equipped to travel and set up seamlessly across Jaipur, Udaipur, Jodhpur, Kota, Ajmer, Bikaner, and destination venues.'
            },
            {
              title: 'Single-Point Accountability',
              description: 'Dedicated on-site technicians manage setup, testing, live cueing, and post-event strike without cluttering your stage.'
            }
          ]
        }
      },
      {
        section_key: 'how_we_work',
        layout_type: 'how_we_work',
        title: 'How We Work',
        subtitle: 'A clear four-step production process from initial enquiry to final applause.',
        sort_order: 5,
        content: {
          eyebrow: 'PRODUCTION WORKFLOW',
          steps: [
            {
              step: '01',
              title: 'Enquiry & Venue Brief',
              description: 'Share your event date, city, venue type, and entry vision via our booking form or WhatsApp.'
            },
            {
              step: '02',
              title: 'Technical & Safety Assessment',
              description: 'We review venue permissions, indoor/outdoor constraints, and recommend suitable effects.'
            },
            {
              step: '03',
              title: 'Rehearsal & Cue Mapping',
              description: 'Equipment is rigged discreetly, tested ahead of guest arrival, and aligned with your DJ or planner.'
            },
            {
              step: '04',
              title: 'Live Show Execution',
              description: 'Our crew fires every effect cleanly on cue while maintaining strict perimeter discipline.'
            }
          ]
        }
      },
      {
        section_key: 'testimonials',
        layout_type: 'testimonials',
        title: 'Client Perspectives',
        subtitle: 'Editable testimonial slots — replace with verified client feedback from the Admin Panel.',
        sort_order: 6,
        content: {
          eyebrow: 'CLIENT WORDS'
        }
      },
      {
        section_key: 'final_cta',
        layout_type: 'cta_banner',
        title: 'Planning a Wedding Entry or Celebration in Rajasthan?',
        subtitle: 'Submit a booking request to check date availability and receive a tailored production plan.',
        sort_order: 7,
        content: {
          eyebrow: 'RESERVE YOUR PRODUCTION CONSULTATION',
          primaryBtnLabel: 'Request Booking Consultation',
          primaryBtnLink: '/booking',
          secondaryBtnLabel: 'Chat on WhatsApp'
        }
      }
    ];

    for (const s of homeSections) {
      const json = JSON.stringify(s.content);
      execute(
        `INSERT INTO page_sections (page_id, section_key, layout_type, title, subtitle, content_json, draft_json, is_visible, sort_order, status)
         VALUES (?, ?, ?, ?, ?, ?, ?, 1, ?, 'published')`,
        [homePage.id, s.section_key, s.layout_type, s.title, s.subtitle, json, json, s.sort_order]
      );
    }

    const aboutSections = [
      {
        section_key: 'about_intro',
        layout_type: 'rich_text',
        title: 'Crafting Atmosphere & Unforgettable Entrances',
        subtitle: 'VIJAY EVENT is a dedicated wedding entry and special effects production house serving celebrations across Rajasthan.',
        sort_order: 1,
        content: {
          eyebrow: 'ABOUT VIJAY EVENT',
          body: 'This business story section is ready for your verified company history. Edit this text directly from Admin → About Us Management to share when VIJAY EVENT was founded, your core production philosophy, and milestones you wish to highlight.',
          imageUrl: '/uploads/placeholders/service-grand-entry.svg'
        }
      },
      {
        section_key: 'vision_mission',
        layout_type: 'two_column',
        title: 'Our Vision & Mission',
        subtitle: 'Guided by precision, visual elegance, and responsible event production.',
        sort_order: 2,
        content: {
          visionTitle: 'Our Vision',
          visionText: 'To be Rajasthan’s most trusted special effects and grand wedding entry production partner, known for refined aesthetics and disciplined execution.',
          missionTitle: 'Our Mission',
          missionText: 'To elevate every sangeet, varmala, reception, and celebration with reliable equipment, thoughtful choreography, and respectful coordination with families, planners, and venues.'
        }
      },
      {
        section_key: 'rajasthan_coverage',
        layout_type: 'coverage_grid',
        title: 'Service Coverage Across Rajasthan',
        subtitle: 'Mobile production teams available for destination weddings, heritage palaces, resorts, and city banquets.',
        sort_order: 3,
        content: {
          cities: ['Jaipur', 'Udaipur', 'Jodhpur', 'Pushkar & Ajmer', 'Kota', 'Bikaner', 'Jaisalmer', 'Mount Abu & Alwar'],
          note: 'Available for travel across all districts of Rajasthan and neighboring destination venues upon advance scheduling.'
        }
      }
    ];

    for (const s of aboutSections) {
      const json = JSON.stringify(s.content);
      execute(
        `INSERT INTO page_sections (page_id, section_key, layout_type, title, subtitle, content_json, draft_json, is_visible, sort_order, status)
         VALUES (?, ?, ?, ?, ?, ?, ?, 1, ?, 'published')`,
        [aboutPage.id, s.section_key, s.layout_type, s.title, s.subtitle, json, json, s.sort_order]
      );
    }
  }

  // 6. Services (All 6 requested services)
  const serviceExists = queryOne('SELECT id FROM services LIMIT 1');
  if (!serviceExists) {
    const servicesData = [
      {
        slug: 'grand-wedding-entry',
        name: 'Grand Wedding Entry',
        short_description: 'Choreographed bride, groom, and couple entry concepts combining architectural framing, mist, and synchronized spark cues.',
        description: 'We design bespoke wedding entry experiences tailored to your venue layout—whether a heritage courtyard, grand ballroom, or open lawn. From varmala processions to reception entrances, our crew coordinates timing with your choreographer and DJ for a seamless moment.',
        cover_image: '/uploads/placeholders/service-grand-entry.svg',
        safety_notes: 'Requires pre-event pathway clearance, unobstructed guest sightlines, and venue management coordination.',
        is_featured: 1,
        sort_order: 1
      },
      {
        slug: 'fog-machine-effects',
        name: 'Fog Machine Effects',
        short_description: 'Dense, low-lying cloud floors and atmospheric haze designed for first dances, varmala stages, and dramatic entrances.',
        description: 'Our low-lying fog setups create a clean, floor-hugging cloud effect that enhances photography without obscuring faces or triggering unnecessary indoor haze when properly configured for the venue.',
        cover_image: '/uploads/placeholders/service-fog-effects.svg',
        safety_notes: 'Indoor deployment requires verification of venue HVAC/smoke sensor policies and non-slip floor precautions.',
        is_featured: 1,
        sort_order: 2
      },
      {
        slug: 'fireworks-and-pyrotechnic-effects',
        name: 'Fireworks and Pyrotechnic Effects',
        short_description: 'Cold spark fountains, aerial displays, and synchronized pyrotechnic sequences for outdoor celebrations and grand finales.',
        description: 'From controlled cold-spark walkways to outdoor aerial fireworks, we plan pyrotechnic moments that frame key wedding milestones with visual impact.',
        cover_image: '/uploads/placeholders/service-fireworks.svg',
        safety_notes: 'Legal & Safety Requirement: All pyrotechnic and fireworks displays are strictly subject to venue approval, applicable local authority/police/fire permissions or NOCs, safe perimeter distances, wind checks, and on-site fire-safety readiness.',
        is_featured: 1,
        sort_order: 3
      },
      {
        slug: 'stage-effects',
        name: 'Stage Effects',
        short_description: 'CO2 jets, confetti blasts, sparkler arrays, and dynamic stage cues for sangeet performances and live concerts.',
        description: 'Elevate sangeet nights, artist performances, and couple reveals with multi-point stage effects triggered cleanly on musical drops and choreography cues.',
        cover_image: '/uploads/placeholders/service-stage-effects.svg',
        safety_notes: 'Requires dedicated power distribution, stage truss/floor load verification, and performer briefing prior to showtime.',
        is_featured: 1,
        sort_order: 4
      },
      {
        slug: 'special-entry-effects',
        name: 'Special Entry Effects',
        short_description: 'Custom multi-effect entry packages pairing floral cannons, bubble/snow machines, and synchronized walkways.',
        description: 'Designed for haldi, mehendi, baraat welcomes, and thematic entries, combining tactile visual elements with clean post-event clearance.',
        cover_image: '/uploads/placeholders/service-special-entry.svg',
        safety_notes: 'Material selection (biodegradable confetti, residue-free fluids) is coordinated with venue housekeeping rules.',
        is_featured: 0,
        sort_order: 5
      },
      {
        slug: 'event-lighting-and-special-experiences',
        name: 'Event Lighting and Special Experiences',
        short_description: 'Pin-spotting, intelligent moving beams, warm uplighting, and atmospheric accents that unify the entire production.',
        description: 'Great special effects rely on balanced lighting. We provide accent lighting and atmospheric visual programming that complements wedding decor and photography.',
        cover_image: '/uploads/placeholders/service-lighting.svg',
        safety_notes: 'Cabling is routed and taped safely away from guest walkways with weather-appropriate protection for outdoor setups.',
        is_featured: 0,
        sort_order: 6
      }
    ];

    for (const s of servicesData) {
      execute(
        `INSERT INTO services (slug, name, short_description, description, cover_image, gallery_images_json, video_url, safety_notes, is_available, is_featured, sort_order)
         VALUES (?, ?, ?, ?, ?, '[]', '', ?, 1, ?, ?)`,
        [s.slug, s.name, s.short_description, s.description, s.cover_image, s.safety_notes, s.is_featured, s.sort_order]
      );
    }
  }

  // 7. Gallery Items (clearly labeled placeholders)
  const galleryExists = queryOne('SELECT id FROM gallery_items LIMIT 1');
  if (!galleryExists) {
    const items = [
      { title: 'Grand Entry Showcase (Placeholder)', url: '/uploads/placeholders/hero-grand-entry.svg', category: 'Grand Entry', is_featured: 1, sort: 1 },
      { title: 'Low-Lying Cloud Floor (Placeholder)', url: '/uploads/placeholders/service-fog-effects.svg', category: 'Fog Effects', is_featured: 1, sort: 2 },
      { title: 'Pyrotechnic Walkway (Placeholder)', url: '/uploads/placeholders/service-fireworks.svg', category: 'Fireworks & Pyro', is_featured: 1, sort: 3 },
      { title: 'Sangeet Stage Effects (Placeholder)', url: '/uploads/placeholders/service-stage-effects.svg', category: 'Stage Effects', is_featured: 1, sort: 4 },
      { title: 'Special Entry Production (Placeholder)', url: '/uploads/placeholders/service-special-entry.svg', category: 'Special Entry', is_featured: 0, sort: 5 },
      { title: 'Event Lighting Design (Placeholder)', url: '/uploads/placeholders/service-lighting.svg', category: 'Lighting', is_featured: 0, sort: 6 }
    ];
    for (const g of items) {
      execute(
        `INSERT INTO gallery_items (title, media_type, url, thumbnail_url, alt_text, category, description, is_featured, sort_order)
         VALUES (?, 'image', ?, ?, ?, ?, 'Editable gallery placeholder. Replace with real event photography in Admin → Gallery Management.', ?, ?)`,
        [g.title, g.url, g.url, g.title, g.category, g.is_featured, g.sort]
      );
    }
  }

  // 8. Team Members (editable placeholders)
  const teamExists = queryOne('SELECT id FROM team_members LIMIT 1');
  if (!teamExists) {
    const members = [
      {
        name: 'Founder / Production Director (Editable)',
        role: 'Lead Production & Client Coordination',
        bio: 'Editable team profile. Update with actual team member name, photo, and background in Admin → Team Management.',
        responsibilities: 'Overall show direction, venue walkthroughs, and wedding planner coordination.',
        photo_url: '/uploads/placeholders/team-placeholder.svg',
        sort: 1
      },
      {
        name: 'Technical Effects Lead (Editable)',
        role: 'Pyrotechnics & Stage Cue Specialist',
        bio: 'Editable team profile. Update with actual team member name, photo, and background in Admin → Team Management.',
        responsibilities: 'Cue programming, cold-spark & fog rigging, and on-site safety perimeter checks.',
        photo_url: '/uploads/placeholders/team-placeholder.svg',
        sort: 2
      }
    ];
    for (const m of members) {
      execute(
        `INSERT INTO team_members (name, role, bio, responsibilities, photo_url, is_visible, sort_order)
         VALUES (?, ?, ?, ?, ?, 1, ?)`,
        [m.name, m.role, m.bio, m.responsibilities, m.photo_url, m.sort]
      );
    }
  }

  // 9. Testimonials (clearly marked placeholder so no fake reviews are presented as real)
  const testExists = queryOne('SELECT id FROM testimonials LIMIT 1');
  if (!testExists) {
    execute(
      `INSERT INTO testimonials (client_name, event_type, event_city, quote, rating, is_placeholder, is_visible, sort_order)
       VALUES (?, ?, ?, ?, 5, 1, 1, 1)`,
      [
        'Verified Client Testimonial (Editable Placeholder)',
        'Wedding Grand Entry',
        'Rajasthan',
        'Replace this placeholder in Admin → Testimonials Management with real, verified feedback from your past wedding clients.'
      ]
    );
  }
}
