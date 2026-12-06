/**
 * The slug of a skill: a short lower-case name in English that says WHICH skill it is ("tracking", "hiding",
 * "language-elvish"), the same wherever and in whatever language the skill is written. It is what effects name when they are
 * meant for one skill. A skill carries its own in `system.slug`, which the user can edit; when it has none, one is made from
 * its name so it still has an identity.
 *
 * Pure functions, no Foundry.
 */

import { slugify } from "../armor/armor_skill_group.js";

/** The normalisation the system already uses for skill slugs: lower case, no accents, hyphen-separated ("Caída (Tumbling)" -> "caida-tumbling"). */
export { slugify };

/**
 * The slug a skill goes by: the one written on it, or one made from its name when it has none.
 * @param {{ name?: string, system?: { slug?: string } }|null|undefined} skill
 * @returns {string} empty only when the skill has neither a slug nor a name
 */
export function effectiveSkillSlug(skill) {
    return slugify(skill?.system?.slug) || slugify(skill?.name);
}
