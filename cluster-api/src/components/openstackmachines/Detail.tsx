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
import { Typography } from '@mui/material';
import { useMemo } from 'react';
import { useParams } from 'react-router';
import { OpenStackMachine } from '../../resources/openstackmachine';
import { useCapiApiVersion } from '../../utils/capiVersion';

type OpenStackMachineNode = { kubeObject: OpenStackMachine };

export function OpenStackMachineDetail({ node }: { node?: OpenStackMachineNode }) {
  const { name: nameParam, namespace: namespaceParam } = useParams<{
    name: string;
    namespace: string;
  }>();
  const crName = nameParam || node?.kubeObject?.metadata?.name;
  const namespace = namespaceParam || node?.kubeObject?.metadata?.namespace;
  if (!crName) return <EmptyContent color="error">Missing resource name</EmptyContent>;
  return <DetailContent crName={crName} namespace={namespace} crdName={OpenStackMachine.crdName} />;
}

interface DetailProps {
  crName: string;
  namespace?: string;
  crdName: string;
}

function DetailContent(props: DetailProps) {
  const apiVersion = useCapiApiVersion(props.crdName, 'v1beta1');
  const Versioned = useMemo(
    () => (apiVersion ? OpenStackMachine.withApiVersion(apiVersion) : OpenStackMachine),
    [apiVersion]
  );
  if (!apiVersion) return <Loader title="Detecting Cluster API version" />;
  return <DetailWithData {...props} Versioned={Versioned} />;
}

function DetailWithData({
  crName,
  namespace,
  crdName,
  Versioned,
}: DetailProps & { Versioned: typeof OpenStackMachine }) {
  const [crd] = CustomResourceDefinition.useGet(crdName, undefined);
  const [item, itemError] = Versioned.useGet(crName, namespace ?? undefined);

  if (itemError && !item) {
    return (
      <EmptyContent color="error">
        Error loading OpenStackMachine {crName}: {itemError?.message}
      </EmptyContent>
    );
  }
  if (!item) return <Loader title="Loading OpenStackMachine details" />;

  const spec = item.spec;
  const status = item.status;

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
      value: item.metadata?.labels?.['cluster.x-k8s.io/cluster-name'] ?? '-',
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
      name: 'Instance State',
      value: status?.instanceState ?? '-',
      hide: !status?.instanceState,
    },
    {
      name: 'Instance ID',
      value: status?.instanceID ?? '-',
      hide: !status?.instanceID,
    },
    {
      name: 'Flavor',
      value: spec?.flavor ?? spec?.flavorID ?? '-',
      hide: !spec?.flavor && !spec?.flavorID,
    },
    {
      name: 'Image',
      value: spec?.image?.id ?? spec?.image?.filter?.name ?? '-',
      hide: !spec?.image?.id && !spec?.image?.filter?.name,
    },
    {
      name: 'SSH Key',
      value: spec?.sshKeyName ?? '-',
      hide: !spec?.sshKeyName,
    },
    {
      name: 'Provider ID',
      value: spec?.providerID ?? '-',
      hide: !spec?.providerID,
    },
    {
      name: 'Addresses',
      value: status?.addresses?.length
        ? status.addresses.map(a => `${a.type ?? ''}: ${a.address ?? ''}`).join(', ')
        : '-',
      hide: !status?.addresses?.length,
    },
    ...(status?.failureReason
      ? [
          {
            name: 'Failure Reason',
            value: <StatusLabel status="error">{status.failureReason}</StatusLabel>,
          },
        ]
      : []),
    ...(status?.failureMessage
      ? [
          {
            name: 'Failure Message',
            value: (
              <Typography component="span" sx={{ color: 'error.main' }}>
                {status.failureMessage}
              </Typography>
            ),
          },
        ]
      : []),
  ];

  return (
    <DetailsGrid
      resourceType={Versioned}
      withEvents
      name={crName}
      namespace={namespace ?? undefined}
      extraInfo={() => extraInfo}
      extraSections={() => [
        {
          id: 'cluster-api.openstackmachine-conditions',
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
