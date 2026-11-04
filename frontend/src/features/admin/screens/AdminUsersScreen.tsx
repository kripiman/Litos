import { type ReactElement, useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import type { RootScreenProps } from '@/app/navigation/types';
import { useDebouncedValue } from '@/shared/hooks/useDebouncedValue';
import { displayNameOf, ROLE_LABELS, STATUS_LABELS, type UserStatus } from '@/shared/model/user';
import { space } from '@/shared/theme/tokens';
import { ChoiceChips } from '@/shared/ui/ChoiceChips';
import { ListRow } from '@/shared/ui/ListRow';
import { QueryList } from '@/shared/ui/QueryList';
import { TextField } from '@/shared/ui/TextField';
import type { UserFilters } from '../api';
import { ROLE_OPTIONS, STATUS_OPTIONS } from '../labels';
import { useUsers } from '../queries';
import type { AssignableRole } from '../schemas';

interface FiltersProps {
  search: string;
  onSearch: (value: string) => void;
  role: AssignableRole | null;
  onRole: (value: AssignableRole | null) => void;
  status: UserStatus | null;
  onStatus: (value: UserStatus | null) => void;
}

/** Fuera de la pantalla para que el campo de búsqueda no pierda el foco al escribir. */
function Filters({ search, onSearch, role, onRole, status, onStatus }: FiltersProps): ReactElement {
  return (
    <View style={styles.filters}>
      <TextField
        label="Buscar por nombre, usuario o correo"
        value={search}
        onChangeText={onSearch}
        autoCapitalize="none"
        autoCorrect={false}
        returnKeyType="search"
      />
      <ChoiceChips
        label="Rol"
        options={ROLE_OPTIONS}
        selected={role}
        onChange={onRole}
        allowDeselect
      />
      <ChoiceChips
        label="Estado"
        options={STATUS_OPTIONS}
        selected={status}
        onChange={onStatus}
        allowDeselect
      />
    </View>
  );
}

export function AdminUsersScreen({ navigation }: RootScreenProps<'AdminUsers'>): ReactElement {
  const [search, setSearch] = useState('');
  const [role, setRole] = useState<AssignableRole | null>(null);
  const [status, setStatus] = useState<UserStatus | null>(null);
  const q = useDebouncedValue(search, 350);
  const filters = useMemo<UserFilters>(() => ({ q, role, status }), [q, role, status]);
  const users = useUsers(filters);

  return (
    <QueryList
      source={users}
      items={users.data?.items ?? []}
      keyExtractor={(user) => user.id}
      separated
      ListHeaderComponent={
        <Filters
          search={search}
          onSearch={setSearch}
          role={role}
          onRole={setRole}
          status={status}
          onStatus={setStatus}
        />
      }
      renderItem={({ item }) => (
        <ListRow
          icon={item.role === 'admin' ? 'shield-account-outline' : 'account-outline'}
          title={displayNameOf(item)}
          subtitle={`${item.email ?? 'Sin correo'}. ${ROLE_LABELS[item.role]}, cuenta ${STATUS_LABELS[item.status].toLowerCase()}`}
          onPress={() => navigation.navigate('AdminUserDetail', { userId: item.id })}
        />
      )}
      loadingLabel="Cargando usuarios"
      errorTitle="No pudimos cargar los usuarios"
      empty={{
        icon: 'account-search-outline',
        title: 'Ninguna cuenta coincide',
        message: 'Prueba con otra búsqueda o quita los filtros.',
      }}
    />
  );
}

const styles = StyleSheet.create({
  filters: { gap: space.sm, marginBottom: space.md },
});
