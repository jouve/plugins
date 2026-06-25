import {
  ConditionsSection,
  DetailsGrid,
  EmptyContent,
  Link,
  Loader,
  type NameValueTableRow,
  StatusLabel,
} from '@kinvolk/headlamp-plugin/lib/components/common';
import CustomResourceDefinition from '@kinvolk/headlamp-plugin/lib/k8s/crd';
import { useMemo } from 'react';
import { useParams } from 'react-router';
import { RKE2Config } from '../../resources/rke2config';
import { useCapiApiVersion } from '../../utils/capiVersion';

type RKE2ConfigNode = { kubeObject: RKE2Config };

export function RKE2ConfigDetail({ node }: { node?: RKE2ConfigNode }) {
  const { name: nameParam, namespace: namespaceParam } = useParams<{
    name: string;
    namespace: string;
  }>();
  const crName = nameParam || node?.kubeObject?.metadata?.name;
  const namespace = namespaceParam || node?.kubeObject?.metadata?.namespace;
  if (!crName) return <EmptyContent color="error">Missing resource name</EmptyContent>;
  return (
    <RKE2ConfigDetailContent crName={crName} namespace={namespace} crdName={RKE2Config.crdName} />
  );
}

interface RKE2ConfigDetailProps {
  crName: string;
  namespace?: string;
  crdName: string;
}

function RKE2ConfigDetailContent(props: RKE2ConfigDetailProps) {
  const apiVersion = useCapiApiVersion(props.crdName, 'v1beta1');
  const VersionedRKE2Config = useMemo(
    () => (apiVersion ? RKE2Config.withApiVersion(apiVersion) : RKE2Config),
    [apiVersion]
  );
  if (!apiVersion) return <Loader title="Detecting Cluster API version" />;
  return <RKE2ConfigDetailWithData {...props} VersionedRKE2Config={VersionedRKE2Config} />;
}

interface RKE2ConfigDetailWithDataProps extends RKE2ConfigDetailProps {
  VersionedRKE2Config: typeof RKE2Config;
}

function RKE2ConfigDetailWithData({
  crName,
  namespace,
  crdName,
  VersionedRKE2Config,
}: RKE2ConfigDetailWithDataProps) {
  const [crd] = CustomResourceDefinition.useGet(crdName, undefined);
  const [item, itemError] = VersionedRKE2Config.useGet(crName, namespace ?? undefined);

  if (itemError && !item) {
    return (
      <EmptyContent color="error">
        Error loading RKE2Config {crName}: {itemError?.message}
      </EmptyContent>
    );
  }
  if (!item) return <Loader title="Loading RKE2Config details" />;

  const status = item.status;
  const clusterName = item.metadata?.labels?.['cluster.x-k8s.io/cluster-name'];

  const extraInfo: NameValueTableRow[] = [
    {
      name: 'Definition',
      value: (
        <Link routeName="crd" params={{ name: crdName }}>
          {crdName}
        </Link>
      ),
      hide: !crd,
    },
    {
      name: 'Cluster',
      value: clusterName ? (
        <Link
          routeName="capicluster"
          params={{ namespace: item.metadata?.namespace ?? '', name: clusterName }}
        >
          {clusterName}
        </Link>
      ) : (
        '-'
      ),
    },
    {
      name: 'Ready',
      value: (
        <StatusLabel status={status?.ready ? 'success' : 'warning'}>
          {status?.ready ? 'True' : 'False'}
        </StatusLabel>
      ),
    },
    {
      name: 'Data Secret Name',
      value: status?.dataSecretName ? (
        <Link
          routeName="secret"
          params={{ namespace: item.metadata?.namespace ?? '', name: status.dataSecretName }}
        >
          {status.dataSecretName}
        </Link>
      ) : (
        '-'
      ),
      hide: !status?.dataSecretName,
    },
    {
      name: 'Observed Generation',
      value:
        status?.observedGeneration !== undefined
          ? `${status.observedGeneration} / ${item.metadata?.generation ?? '-'}`
          : '-',
      hide: status?.observedGeneration === undefined,
    },
  ];

  return (
    <DetailsGrid
      resourceType={VersionedRKE2Config}
      withEvents
      name={crName}
      namespace={namespace ?? undefined}
      extraInfo={() => extraInfo}
      extraSections={() => [
        {
          id: 'cluster-api.rke2config-conditions',
          section: (
            <ConditionsSection
              resource={{
                ...item.jsonData,
                status: { ...item.jsonData.status, conditions: item.conditions },
              }}
            />
          ),
        },
      ]}
    />
  );
}
