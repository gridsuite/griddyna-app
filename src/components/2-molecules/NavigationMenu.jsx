/**
 * Copyright (c) 2021, RTE (http://www.rte-france.com)
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/.
 */

import { useCallback, useState } from 'react';
import PropTypes from 'prop-types';
import {
    Accordion,
    AccordionDetails,
    AccordionSummary,
    Box,
    Divider,
    IconButton,
    List,
    ListItem,
    ListItemButton,
} from '@mui/material';
import { useIntl } from 'react-intl';
import { CustomTooltip, hasPermissionLevel, mergeSx, OverflowableText, PermissionType } from '@gridsuite/commons-ui';
import MoreVertIcon from '@mui/icons-material/MoreVert';
import LockIcon from '@mui/icons-material/Lock';
import EditOffIcon from '@mui/icons-material/EditOff';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import ContextMenu from './ContextMenu';
import AddButton from '../1-atoms/buttons/AddButton';
import { styles } from './NavigationMenuStyles';
import NewMappingDialog from './rhf/dialogs/new-mapping/NewMappingDialog';
import { styles as sharedStyles } from 'utils/styles-utils';

const NavigationMenu = (props) => {
    const { items, removeItem, exportItem, addItem, selectItem, selected = undefined } = props;
    const intl = useIntl();

    const [anchor, setAnchor] = useState(null);

    const [addDialog, setAddDialog] = useState(null);
    const setMenu = (event) => setAnchor(event.currentTarget);

    const buildOptions = useCallback(
        (itemId) => {
            const { name: itemName, permission: itemPermission } = items?.find((item) => item.id === itemId) || {};
            const options = [];
            if (removeItem) {
                options.push({
                    label: intl.formatMessage({ id: 'removeMapping' }),
                    action: removeItem(itemId),
                });
            }
            if (exportItem) {
                options.push({
                    label: intl.formatMessage({ id: 'exportMapping' }),
                    action: exportItem(itemId, itemName),
                    disabled: !itemName || !hasPermissionLevel(itemPermission, PermissionType.READ),
                });
            }
            return options;
        },
        [removeItem, exportItem, intl, items]
    );

    const closeContextMenu = () => setAnchor(null);

    const closeAddDialog = () => {
        setAddDialog(null);
    };
    const [isMenuExpanded, setIsMenuExpanded] = useState(true);

    return (
        <Accordion expanded={items?.length && isMenuExpanded} onChange={(_, expanded) => setIsMenuExpanded(expanded)}>
            <AccordionSummary
                expandIcon={items.length ? <ExpandMoreIcon /> : undefined}
                sx={sharedStyles.accordionSummary}
            >
                {addItem !== undefined && (
                    <Box sx={{ paddingRight: 1 }}>
                        <AddButton
                            label={intl.formatMessage({ id: 'addMapping' })}
                            onClick={(event) => {
                                event.stopPropagation(); //  to avoid event bubbles up to AccordionSummary which change open/close state
                                setAddDialog(true);
                            }}
                            sx={styles.new}
                        />
                    </Box>
                )}
            </AccordionSummary>
            <Divider />

            <AccordionDetails sx={sharedStyles.accordionDetails}>
                <List>
                    {items.map((item) => {
                        let permissionIcon = null;
                        if (item.name && !hasPermissionLevel(item.permission, PermissionType.READ)) {
                            permissionIcon = (
                                <CustomTooltip title={intl.formatMessage({ id: 'restricted' })}>
                                    <LockIcon sx={{ ml: 1, flexShrink: 0, pb: 0.5 }} color="main" />
                                </CustomTooltip>
                            );
                        } else if (item.name && !hasPermissionLevel(item.permission, PermissionType.WRITE)) {
                            permissionIcon = (
                                <CustomTooltip title={intl.formatMessage({ id: 'readOnly' })}>
                                    <EditOffIcon sx={{ ml: 1, flexShrink: 0, pb: 0.5 }} color="main" />
                                </CustomTooltip>
                            );
                        }
                        return (
                            <ListItem
                                key={item.id}
                                secondaryAction={
                                    <IconButton edge="end" id={item.id} onClick={setMenu}>
                                        <MoreVertIcon />
                                    </IconButton>
                                }
                                disablePadding
                            >
                                <ListItemButton selected={item.id === selected} onClick={selectItem(item.id)}>
                                    <OverflowableText
                                        text={item.name ?? intl.formatMessage({ id: 'elementNotFound' })}
                                        sx={mergeSx(styles.itemText, {
                                            color: item.name ? undefined : 'error.main',
                                            flexGrow: 1,
                                        })}
                                    />
                                    {permissionIcon}
                                </ListItemButton>
                            </ListItem>
                        );
                    })}
                </List>
                {anchor !== null && (
                    <ContextMenu anchorEl={anchor} open onClose={closeContextMenu} options={buildOptions(anchor.id)} />
                )}
                {addDialog !== null && (
                    <NewMappingDialog open onClose={closeAddDialog} onSubmit={addItem} items={items} />
                )}
            </AccordionDetails>
        </Accordion>
    );
};

NavigationMenu.propTypes = {
    items: PropTypes.array.isRequired,
    addItem: PropTypes.func,
    removeItem: PropTypes.func,
    exportItem: PropTypes.func,
    selectItem: PropTypes.func.isRequired,
    selected: PropTypes.string,
};

export default NavigationMenu;
