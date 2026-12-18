import { ChangeHistoryCard } from './components/change-history-card';
import { ConfigLayout } from './components/config-layout';
import { EffectiveTimeNoticeCard } from './components/effective-time-notice-card';
import { OperationConfigCard } from './components/operation-config-card';

export function ConfigTab() {
  return (
    <ConfigLayout
      main={<OperationConfigCard />}
      aside={
        <>
          <EffectiveTimeNoticeCard />
          <ChangeHistoryCard />
        </>
      }
    />
  );
}
