'use client';

import { ArrowDown, ArrowUp, ChevronDown, Layers3 } from 'lucide-react';
import { navigationPaths, type SectionKey, type SiteContent } from '../../content/site-content';
import { AddButton, Field, FormCard, Lines, NumberField, RemoveButton, Toggle } from './EditorFields';
import type { UpdateContent } from './useSiteEditor';

type Props = { content: SiteContent; update: UpdateContent };
const sectionNames: Record<SectionKey, string> = {
  home: 'Hero', skills: 'Skills', projects: 'Projects', 'about-me': 'About', contact: 'Contact', writing: 'Writing archive',
};

export function Appearance({ content, update }: Props) {
  const { appearance, media } = content;
  const fonts = {
    original: { heading: 'monospace', body: 'system-ui, sans-serif' },
    system: { heading: 'system-ui, sans-serif', body: 'system-ui, sans-serif' },
    serif: { heading: 'Georgia, serif', body: 'Georgia, serif' },
    mono: { heading: 'monospace', body: 'monospace' },
  };
  return (
    <div className="admin-stack">
      <div className="admin-editor-grid">
        <FormCard title="Typography" description="These settings apply to your public portfolio.">
          <label className="admin-field">Font<select aria-label="Font" value={appearance.font}
            onChange={(event) => update('appearance', { ...appearance, font: event.target.value as typeof appearance.font })}>
            <option value="original">Portfolio default</option><option value="system">System sans-serif</option>
            <option value="serif">Georgia</option><option value="mono">Monospace</option>
          </select></label>
          <div className="admin-form-grid">
            <NumberField label="Base size (px)" value={appearance.fontSize} min={12} max={24} change={(fontSize) => update('appearance', { ...appearance, fontSize })} />
            <NumberField label="Heading scale (%)" value={appearance.headingScale} min={75} max={150} change={(headingScale) => update('appearance', { ...appearance, headingScale })} />
          </div>
        </FormCard>
        <FormCard title="Type preview">
          <div className="admin-type-preview" style={{ fontFamily: fonts[appearance.font].body, fontSize: Math.max(12, Math.min(appearance.fontSize, 24)) }}>
            <strong style={{ fontFamily: fonts[appearance.font].heading, fontSize: `${1.65 * Math.max(75, Math.min(150, appearance.headingScale)) / 100}em` }}>Portfolio heading</strong>
            <p>Body text for project descriptions and articles.</p>
          </div>
        </FormCard>
      </div>
      <FormCard title="Site images" description="Use a path from your public folder or an HTTPS image URL.">
        <div className="admin-form-grid">
          {([['Header logo', 'logo'], ['Hero background', 'hero'], ['About portrait', 'portrait']] as const)
            .map(([label, key]) => <Field key={key} label={label} value={media[key]}
              change={(value) => update('media', { ...media, [key]: value })} />)}
        </div>
      </FormCard>
    </div>
  );
}

export function ProfileSettings({ content, update }: Props) {
  const { profile, copy } = content;
  return (
    <div className="admin-stack">
      <div className="admin-editor-grid">
        <FormCard title="Identity">
          <div className="admin-form-grid">
            {([['Full name', 'fullName'], ['Header brand', 'navtext'], ['Contact email', 'email'], ['Resume URL', 'resumeLink']] as const)
              .map(([label, key]) => <Field key={key} label={label} type={key === 'email' ? 'email' : 'text'} value={profile[key]}
                change={(value) => update('profile', { ...profile, [key]: value })} />)}
          </div>
          <Lines label="Hero roles (one per line)" values={profile.titleArray} change={(titleArray) => update('profile', { ...profile, titleArray })} />
        </FormCard>
        <FormCard title="Social links">
          {([['GitHub', 'github'], ['LinkedIn', 'linkedin'], ['Medium', 'medium'], ['Instagram', 'instagram']] as const).map(([label, key]) =>
            <Field key={key} label={label} value={profile.socialLinks[key]}
              change={(value) => update('profile', { ...profile, socialLinks: { ...profile.socialLinks, [key]: value } })} />)}
        </FormCard>
      </div>
      <FormCard title="About section">
        <div className="admin-form-grid">
          {([['Introduction', 'main'], ['Journey', 'journey'], ['Passion', 'passion'], ['Contact invitation', 'connect']] as const)
            .map(([label, key]) => <Field key={key} multiline label={label} value={profile.about[key]}
              change={(value) => update('profile', { ...profile, about: { ...profile.about, [key]: value } })} />)}
        </div>
        <Lines label="About highlights (one per line)" values={profile.about.skills}
          change={(skills) => update('profile', { ...profile, about: { ...profile.about, skills } })} />
      </FormCard>
      <FormCard title="Site copy">
        <div className="admin-form-grid">
          {([['Hero greeting', 'greeting'], ['Contact message', 'contact'], ['Footer text', 'footer'], ['Hire button', 'hire'], ['Resume button', 'resume'], ['Source button', 'source']] as const)
            .map(([label, key]) => <Field key={key} label={label} multiline={key === 'contact'} value={copy[key]}
              change={(value) => update('copy', { ...copy, [key]: value })} />)}
        </div>
      </FormCard>
    </div>
  );
}

export function SectionSettings({ content, update }: Props) {
  const { sections, homeOrder, navigation } = content;
  function move(index: number, direction: number) {
    const next = index + direction;
    const order = [...homeOrder];
    [order[index], order[next]] = [order[next], order[index]];
    update('homeOrder', order);
  }

  return (
    <div className="admin-stack">
      <FormCard title="Public layout">
        <div className="admin-toggle-list">
          <Toggle label="Show header" value={content.showNavigation} change={(value) => update('showNavigation', value)} />
          <Toggle label="Show footer" value={content.showFooter} change={(value) => update('showFooter', value)} />
          <Toggle label="Collect public page analytics" value={content.trackAnalytics} change={(value) => update('trackAnalytics', value)} />
        </div>
      </FormCard>
      <FormCard title="Homepage sections" description="Open a section to edit its heading, description, or visibility.">
        <div className="admin-section-list">
          {[...homeOrder, 'writing' as const].map((key, index) => (
            <details key={key} className="admin-section">
              <summary><Layers3 size={16} /><strong>{sectionNames[key]}</strong>
                <span className="admin-status">{sections[key].visible ? 'Visible' : 'Hidden'}</span><ChevronDown size={16} />
              </summary>
              <div className="admin-section-body admin-form-stack">
                <div className="admin-form-grid">
                  {(['title', 'description'] as const).map((field) =>
                    <Field key={field} label={field === 'title' ? 'Heading' : 'Description'} value={sections[key][field]}
                      change={(value) => update('sections', { ...sections, [key]: { ...sections[key], [field]: value } })} />)}
                </div>
                <div className="admin-section-actions">
                  <Toggle label={key === 'writing' ? 'Show the writing archive' : 'Show on homepage'} value={sections[key].visible}
                    change={(visible) => update('sections', { ...sections, [key]: { ...sections[key], visible } })} />
                  {key !== 'writing' && <div className="admin-actions">
                    <button type="button" className="admin-button admin-icon-button" aria-label={`Move ${sectionNames[key]} up`}
                      disabled={index === 0} onClick={() => move(index, -1)}><ArrowUp size={16} /></button>
                    <button type="button" className="admin-button admin-icon-button" aria-label={`Move ${sectionNames[key]} down`}
                      disabled={index === homeOrder.length - 1} onClick={() => move(index, 1)}><ArrowDown size={16} /></button>
                  </div>}
                </div>
              </div>
            </details>
          ))}
        </div>
      </FormCard>
      <FormCard title="Header links">
        <div className="admin-entry-rows">
          {navigationPaths.map((path) => <div className="admin-settings-row" key={path}>
            <code>{path}</code>
            <Field label="Link label" value={navigation[path].label}
              change={(label) => update('navigation', { ...navigation, [path]: { ...navigation[path], label } })} />
            <Toggle label="Visible" value={navigation[path].visible}
              change={(visible) => update('navigation', { ...navigation, [path]: { ...navigation[path], visible } })} />
          </div>)}
        </div>
      </FormCard>
    </div>
  );
}

export function SkillsEditor({ content, update }: Props) {
  const { skills } = content;
  return (
    <section className="admin-card">
      <div className="admin-card-head">
        <div><h2>Homepage skills</h2><p>{skills.length} {skills.length === 1 ? 'skill' : 'skills'}</p></div>
        <AddButton label="Add skill" onClick={() => update('skills', [...skills, { name: '', icon: '' }])} />
      </div>
      {skills.length ? <div className="admin-entry-rows">
        {skills.map((skill, index) => <div className="admin-settings-row admin-skill-row" key={index}>
          <span className="admin-icon-box">
            {skill.icon.startsWith('/icons/') ? <img src={skill.icon} width={20} height={20} alt="" /> : <Layers3 size={17} />}
          </span>
          <Field label="Skill name" value={skill.name} change={(name) =>
            update('skills', skills.map((item, i) => i === index ? { ...skill, name } : item))} />
          <Field label="Icon path or HTTPS URL" value={skill.icon} placeholder="Optional" change={(icon) =>
            update('skills', skills.map((item, i) => i === index ? { ...skill, icon } : item))} />
          <RemoveButton label="Remove skill" onClick={() => update('skills', skills.filter((_, i) => i !== index))} />
        </div>)}
      </div> : <p className="admin-inline-note">Add a skill to show it on the homepage.</p>}
    </section>
  );
}
