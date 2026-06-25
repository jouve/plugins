import {
  Link,
  Loader,
  ResourceListView,
  StatusLabel,
} from '@kinvolk/headlamp-plugin/lib/components/common';
import { useMemo } from 'react';
import { OpenStackMachine } from '../../resources/openstackmachine';
import { useCapiApiVersion } from '../../utils/capiVersion';
import { getPhaseStatus } from '../common/util';

interface ListWithDataProps {
  OpenStackMachineClass: typeof OpenStackMachine;
}

function OpenStackMachinesListWithData({ OpenStackMachineClass }: ListWithDataProps) {
  return (
    <ResourceListView
      title="OpenStack Machines"
      resourceClass={OpenStackMachineClass}
      columns={[
        'name',
        'namespace',
        {
          id: 'cluster',
          label: 'Cluster',
          getValue: item => item.metadata?.labels?.['cluster.x-k8s.io/cluster-name'] ?? '-',
          render: item => {
            const name = item.metadata?.labels?.['cluster.x-k8s.io/cluster-name'];
            if (!name) return <>—</>;
            return (
              <Link routeName="capicluster" params={{ name, namespace: item.metadata?.namespace }}>
                {name}
              </Link>
            );
          },
        },
        {
          id: 'ready',
          label: 'Ready',
          getValue: item => (item.status?.ready ? 1 : 0),
          render: item => (
            <StatusLabel status={item.status?.ready ? 'success' : 'warning'}>
              {item.status?.ready ? 'True' : 'False'}
            </StatusLabel>
          ),
        },
        {
          id: 'state',
          label: 'State',
          getValue: item => item.status?.instanceState ?? '-',
          render: item => {
            const state = item.status?.instanceState;
            if (!state) return <>—</>;
            return <StatusLabel status={getPhaseStatus(state) || 'warning'}>{state}</StatusLabel>;
          },
        },
        {
          id: 'flavor',
          label: 'Flavor',
          getValue: item => item.spec?.flavor ?? item.spec?.flavorID ?? '-',
        },
        'age',
      ]}
    />
  );
}

export function OpenStackMachinesList() {
  const version = useCapiApiVersion(OpenStackMachine.crdName, 'v1beta1');
  const Versioned = useMemo(
    () => (version ? OpenStackMachine.withApiVersion(version) : OpenStackMachine),
    [version]
  );
  if (!version) return <Loader title="Detecting Cluster API version" />;
  return <OpenStackMachinesListWithData OpenStackMachineClass={Versioned} />;
}
