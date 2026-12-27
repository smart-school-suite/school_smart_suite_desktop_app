import { assetUrl } from "../../utils/assets";
import ProfileAvatar from "../Profile/ProfileAvatar";

const getFieldValue = (data, field, aliases) => {
  if (!data) return "";
  if (field && data[field]) return data[field];
  for (const key of aliases) {
    if (data[key]) return data[key];
  }
  return "";
};

const getFirstName = (data, field) =>
  getFieldValue(data, field, ["first_name", "s_first_name", "t_first_name", "a_first_name"]);

const getLastName = (data, field) =>
  getFieldValue(data, field, ["last_name", "s_last_name", "t_last_name", "a_last_name"]);

const getUsername = (data, field) =>
  getFieldValue(data, field, ["username", "s_username", "t_username", "a_username"]);

const toInitials = (names) =>
  names
    .filter(Boolean)
    .map((name) => name.charAt(0).toUpperCase())
    .join("");

/** First and last name initials; rows that only carry a full name use its first and last words. */
const getInitials = (data, firstNameField, lastNameField) => {
  const initials = toInitials([getFirstName(data, firstNameField), getLastName(data, lastNameField)]);
  if (initials) return initials;
  const words = String(data?.name ?? "").trim().split(/\s+/).filter(Boolean);
  return toInitials(words.length > 1 ? [words[0], words[words.length - 1]] : words);
};

const getAvatarSources = (props) => {
  const { data, value, avatarField, colDef } = props;
  const field = avatarField || colDef?.field;
  const key = (avatarField && data?.[avatarField]) || value;
  return [assetUrl(key), field ? data?.[`${field}_url`] : null].filter(
    (source, index, sources) => Boolean(source) && sources.indexOf(source) === index,
  );
};

export const AvatarRenderer = (props) => {
  const { data, firstNameField, lastNameField, usernameField } = props;
  const username = getUsername(data, usernameField);
  const initials = getInitials(data, firstNameField, lastNameField);

  return (
    <div className="d-flex flex-row align-items-center w-100 h-100 gap-3 font-size-sm overflow-hidden">
      <ProfileAvatar
        src={getAvatarSources(props)}
        initials={initials}
        size="2rem"
        alt={username ? `@${username}` : ""}
      />
      {username && <span className="text-truncate">@{username}</span>}
    </div>
  );
};
