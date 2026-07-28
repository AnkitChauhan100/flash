local stockKey = KEYS[1]
local reservationKey = KEYS[2]

local quantity = tonumber(ARGV[1])
local reservationData = ARGV[2]
local expiry = tonumber(ARGV[3])


local currentStock = tonumber(redis.call(
    "GET",
    stockKey
))


if currentStock == nil then
    return -1
end


if currentStock < quantity then
    return 0
end


redis.call(
    "DECRBY",
    stockKey,
    quantity
)


redis.call(
    "SET",
    reservationKey,
    reservationData,
    "EX",
    expiry
)


return 1