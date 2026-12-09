/**
 * Copyright (c) 2021, RTE (http://www.rte-france.com)
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/.
 */

import { EquipmentType } from '@gridsuite/commons-ui';
import { PropertyMappingDefinition } from '../redux/types/model.type';
import { EquipmentValues } from '../redux/types/network.type';

export const getPossibleOptionsForProperty = (
    propertyMappingDefinition: PropertyMappingDefinition,
    networkPropertyValues: EquipmentValues[]
) => {
    // If mapping definition includes BUS, add BUSBAR_SECTION as a possible type
    // automate model does not necessarily have to declare BUSBAR_SECTION type
    const possibleTypes = propertyMappingDefinition.equipmentTypes.includes(EquipmentType.BUS)
        ? [...propertyMappingDefinition.equipmentTypes, EquipmentType.BUSBAR_SECTION]
        : propertyMappingDefinition.equipmentTypes;
    const possibleValues = possibleTypes.reduce(
        (arr, possibleType) => [
            ...arr,
            ...(networkPropertyValues?.find((equipmentValues) => equipmentValues.type === possibleType)?.values[
                propertyMappingDefinition.equipmentProperty.toUpperCase()
            ] ?? []),
        ],
        [] as string[]
    );

    return possibleValues.map((possibleValue) => ({
        value: possibleValue,
        label: possibleValue,
    }));
};
