/**
 * The slug of a skill: what identifies it for the effects that name one skill.
 */
import { slugify, effectiveSkillSlug } from '../module/core/skills/skill_slug.js';

describe('slugify', () => {
  test('lower case, hyphens instead of spaces and symbols', () => {
    expect(slugify("Tracking")).toBe("tracking");
    expect(slugify("Language - Elvish")).toBe("language-elvish");
    expect(slugify("Weapon: Short Sword")).toBe("weapon-short-sword");
  });

  test('takes the accents off, so a Spanish name makes a plain slug', () => {
    expect(slugify("Caída")).toBe("caida");
    expect(slugify("Navegación (Mar)")).toBe("navegacion-mar");
  });

  test('no repeated, leading or trailing hyphens', () => {
    expect(slugify("  --Hiding / Stalking--  ")).toBe("hiding-stalking");
  });

  test('keeps digits', () => {
    expect(slugify("Weapons - 1 Hand Edged")).toBe("weapons-1-hand-edged");
  });

  test('anything that is not text gives an empty slug', () => {
    expect(slugify("")).toBe("");
    expect(slugify(null)).toBe("");
    expect(slugify(undefined)).toBe("");
    expect(slugify("***")).toBe("");
  });

  test('is idempotent: a slug stays as it is', () => {
    expect(slugify(slugify("Weapons - 1 Hand Edged"))).toBe("weapons-1-hand-edged");
  });
});

describe('effectiveSkillSlug', () => {
  test('the slug written on the skill wins, cleaned up', () => {
    expect(effectiveSkillSlug({ name: "Rastrear", system: { slug: "Tracking" } })).toBe("tracking");
  });

  test('without one, it is made from the name', () => {
    expect(effectiveSkillSlug({ name: "Hiding", system: { slug: "" } })).toBe("hiding");
    expect(effectiveSkillSlug({ name: "Hiding", system: {} })).toBe("hiding");
    expect(effectiveSkillSlug({ name: "Hiding" })).toBe("hiding");
  });

  test('a slug that is only symbols counts as none', () => {
    expect(effectiveSkillSlug({ name: "Swimming", system: { slug: "  " } })).toBe("swimming");
  });

  test('a skill with neither is empty', () => {
    expect(effectiveSkillSlug({ name: "", system: {} })).toBe("");
    expect(effectiveSkillSlug(null)).toBe("");
  });
});
