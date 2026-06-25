import {
  Link,
  Loader,
  ResourceListView,
  StatusLabel,
} from '@kinvolk/headlamp-plugin/lib/components/common';
import { useMemo } from 'react';
import { RKE2Config } from '../../resources/rke2config';
import { useCapiApiVersion } from '../../utils/capiVersion';

interface RKE2ConfigsListWithDataProps {
  RKE2ConfigClass: typeof RKE2Config;
}

function RKE2ConfigsListWithData({ RKE2ConfigClass }: RKE2ConfigsListWithDataProps) {
  return (
    <ResourceListView
      title="RKE2 Configs"
      resourceClass={RKE2ConfigClass}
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
          id: 'datasecret',
          label: 'Data Secret',
          getValue: item => item.status?.dataSecretName ?? '-',
        },
        'age',
      ]}
    />
  );
}

export function RKE2ConfigsList() {
  const version = useCapiApiVersion(RKE2Config.crdName, 'v1beta1');
  const VersionedRKE2Config = useMemo(
    () => (version ? RKE2Config.withApiVersion(version) : RKE2Config),
    [version]
  );
  if (!version) return <Loader title="Detecting Cluster API version" />;
  return <RKE2ConfigsListWithData RKE2ConfigClass={VersionedRKE2Config} />;
}
