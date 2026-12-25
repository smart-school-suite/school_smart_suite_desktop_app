import {
  AtSign,
  Dot,
  ImageUp,
  KeyRound,
  Mail,
  MapPin,
  Phone,
  Trash2,
  UserRound,
  UserRoundPen,
} from "lucide-react";
import { useState } from "react";
import { Drawer } from "../../components/drawer/Drawer";
import { SettingsRow, SettingsSection, useSettingsTone } from "../../components/Settings/SettingsSection";
import { NotFoundError } from "../../components/errors/Error";
import ProfileAvatar, { getAvatarSources, getInitials } from "../../components/Profile/ProfileAvatar";
import ProfilePhotoMenu from "../../components/Profile/ProfilePhotoMenu";
import { useProfilePhoto } from "../../components/Profile/useProfilePhoto";
import RectangleSkeleton from "../../components/SkeletonPageLoader/RectangularSkeleton";
import ChangePassword from "../../DrawerContent/Profile/ChangePassword";
import EditProfile from "../../DrawerContent/Profile/EditProfile";
import { useGetAuthSchoolAdmin } from "../../hooks/schoolAdmin/useGetAuthSchoolAdmin";
import Button from "../../components/Buttons/Button";
import { DRAWER_SIZE } from "@/constants/ui";
import T, { tr } from "../../i18n/T";
import { translateServer } from "../../i18n/serverText";
const SECTIONS = [
  {
    get title() { return tr("Personal details"); },
    rows: [
      { field: "name", get label() { return tr("Full name"); }, icon: UserRound, get empty() { return tr("Add your full name"); } },
      { field: "first_name", get label() { return tr("First name"); }, icon: UserRound, get empty() { return tr("Add your first name"); } },
      { field: "last_name", get label() { return tr("Last name"); }, icon: UserRound, get empty() { return tr("Add your last name"); } },
      { field: "username", get label() { return tr("Username"); }, icon: AtSign, get empty() { return tr("Choose a username"); }, format: (value) => `@${value}` },
    ],
  },
  {
    get title() { return tr("Contact details"); },
    rows: [
      { field: "email", get label() { return tr("Email"); }, icon: Mail, get empty() { return tr("Add your email"); }, plain: true },
      { field: "phone", get label() { return tr("Phone number"); }, icon: Phone, get empty() { return tr("Add a phone number"); } },
    ],
  },
  {
    get title() { return tr("Location"); },
    rows: [{ field: "address", get label() { return tr("Address"); }, icon: MapPin, get empty() { return tr("Add your address"); } }],
  },
];

function ProfileSkeleton() {
  return (
    <div className="d-flex flex-column gap-3">
      <RectangleSkeleton width="100%" height="14rem" />
      <RectangleSkeleton width="100%" height="10rem" />
      <RectangleSkeleton width="100%" height="8rem" />
    </div>
  );
}

function Profile() {
  const { data, isLoading, error } = useGetAuthSchoolAdmin();
  const tone = useSettingsTone();
  const [drawer, setDrawer] = useState({ open: false, focusField: null });
  const [passwordOpen, setPasswordOpen] = useState(false);
  const schoolAdmin = data?.data?.authSchoolAdmin;
  const school = data?.data?.schoolDetails?.school;
  const photoSources = getAvatarSources(schoolAdmin);
  const initials = getInitials(schoolAdmin?.first_name, schoolAdmin?.last_name, schoolAdmin?.name);
  const photo = useProfilePhoto({ photoSources, name: schoolAdmin?.name });

  const openEditor = (focusField = null) => setDrawer({ open: true, focusField });
  const closeEditor = () => setDrawer((current) => ({ ...current, open: false }));

  if (isLoading) return <ProfileSkeleton />;
  if (error) {
    return (
      <NotFoundError
        title={translateServer(error?.response?.data?.errors?.title)}
        description={translateServer(error?.response?.data?.errors?.description)}
      />
    );
  }

  return (
    <div className="position-relative h-100 overflow-y-auto scrollbar-xs d-flex flex-column gap-3 pe-1 pb-3 font-size-sm">
      <div className={`profile-card border rounded-4 overflow-hidden flex-shrink-0 ${tone.card}`}>
        <div className="profile-cover" aria-hidden="true" />
        <div className="px-4 pb-3 d-flex flex-column gap-3">
          <div className="d-flex align-items-end justify-content-between gap-3">
            <div className="profile-header__avatar">
              <ProfilePhotoMenu
                photo={photo}
                src={photoSources}
                initials={initials}
                name={schoolAdmin?.name}
                size="7rem"
                ringClassName={tone.darkMode ? "profile-avatar-ring--dark" : "profile-avatar-ring"}
                portal
              />
            </div>
            <Button variant="secondary" onClick={() => openEditor()}>
              <UserRoundPen size={15} strokeWidth={1.75} />
              <T>Edit profile</T>
            </Button>
          </div>
          <div className="d-flex flex-column gap-1">
            <span className="font-size-md fw-semibold text-capitalize">{schoolAdmin?.name}</span>
            <div className="d-flex flex-row flex-wrap align-items-center text-iron-500">
              {schoolAdmin?.username && <span>@{schoolAdmin.username}</span>}
              {schoolAdmin?.username && <Dot size={14} />}
              <span><T>School Admin</T></span>
              {school?.name && <Dot size={14} />}
              {school?.name && <span>{school.name}</span>}
            </div>
            {school?.country?.country && (
              <span className="d-inline-flex align-items-center gap-1 text-iron-500">
                <MapPin size={13} strokeWidth={1.75} />
                {school.country.country}
              </span>
            )}
          </div>
        </div>
      </div>

      <SettingsSection title={tr("Profile photo")}>
        <div className="profile-row d-flex align-items-center gap-3 px-3">
          <button
            type="button"
            className="p-0 border-0 bg-transparent rounded-circle flex-shrink-0"
            onClick={photo.hasPhoto ? photo.openViewer : photo.openPicker}
            aria-label={photo.hasPhoto ? tr("View profile photo") : tr("Upload profile photo")}
          >
            <ProfileAvatar src={photoSources} initials={initials} size="2.5rem" />
          </button>
          <span className="d-flex flex-column flex-grow-1 overflow-hidden gap-1">
            <span className="fw-medium lh-none">{photo.hasPhoto ? tr("Your profile photo") : tr("No profile photo yet")}</span>
            <span className="text-iron-500 font-size-xs text-truncate">
              <T>JPEG, PNG or WebP. You can crop it before it's saved.</T>
            </span>
          </span>
          <Button
            variant="secondary"
            className="flex-shrink-0"
            onClick={photo.openPicker}
          >
            <ImageUp size={15} strokeWidth={1.75} />
            {photo.hasPhoto ? tr("Change") : tr("Upload")}
          </Button>
          {photo.hasPhoto && (
            <Button
              variant="ghost"
              shape="circle"
              danger
              className="flex-shrink-0"
              onClick={photo.requestRemove}
              aria-label={tr("Remove profile photo")}
              title={tr("Remove profile photo")}
            >
              <Trash2 size={16} strokeWidth={1.75} />
            </Button>
          )}
        </div>
      </SettingsSection>

      {SECTIONS.map((section) => (
        <SettingsSection key={section.title} title={section.title} divided>
          {section.rows.map((row) => {
            const raw = schoolAdmin?.[row.field];
            return (
              <SettingsRow
                key={row.field}
                icon={row.icon}
                label={row.label}
                value={raw ? (row.format ? row.format(raw) : raw) : null}
                emptyText={row.empty}
                plain={row.plain || Boolean(row.format)}
                onClick={() => openEditor(row.field)}
              />
            );
          })}
        </SettingsSection>
      ))}

      <SettingsSection title={tr("Security")}>
        <SettingsRow
          icon={KeyRound}
          label={tr("Password")}
          value="••••••••••"
          plain
          onClick={() => setPasswordOpen(true)}
        />
      </SettingsSection>

      {photo.elements}

      <Drawer
        isOpen={passwordOpen}
        onClose={() => setPasswordOpen(false)}
        title={tr("Change password")}
        size={DRAWER_SIZE.MD}
        closeOnOutsideClick={false}
      >
        <ChangePassword handleClose={() => setPasswordOpen(false)} />
      </Drawer>

      <Drawer isOpen={drawer.open} onClose={closeEditor} title={tr("Edit profile")} size={DRAWER_SIZE.MD} className="profile-drawer">
        <EditProfile handleClose={closeEditor} drawerData={{ schoolAdmin, focusField: drawer.focusField }} />
      </Drawer>
    </div>
  );
}

export default Profile;
