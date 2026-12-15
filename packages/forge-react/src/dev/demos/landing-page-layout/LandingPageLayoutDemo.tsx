import { ForgeButton, ForgeCard, ForgeLandingPageLayout } from '@tylertech/forge-react';

export function LandingPageLayoutDemo(): JSX.Element {
  return (
    <>
      <h2 className="forge-typography--subheading4">Landing Page Layout</h2>
      <ForgeLandingPageLayout mode="two-third">
        <span slot="secondary-title">Welcome</span>
        <span slot="main-title">Get started with your services</span>
        <ForgeButton slot="action" variant="filled">
          Get started
        </ForgeButton>
        <ForgeButton slot="action" variant="outlined">
          Learn more
        </ForgeButton>
        <ForgeCard slot="announcements">
          <p className="forge-typography--body1">Have any events or important updates? Highlight them here.</p>
        </ForgeCard>
        <ForgeCard slot="left">Popular services</ForgeCard>
        <ForgeCard slot="right">Recent activity</ForgeCard>
        <div slot="footer" style={{ paddingBlock: 'var(--forge-spacing-large)' }}>
          &copy; {new Date().getFullYear()} City Services
        </div>
      </ForgeLandingPageLayout>
    </>
  );
}
