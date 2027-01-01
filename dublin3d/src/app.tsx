import { useState, useEffect, useRef, useMemo, useCallback } from "react";
import type { ChangeEvent, PointerEvent as ReactPointerEvent, CSSProperties } from "react";
import { useGrokTheme } from "./theme";


// Downtown Dublin, Georgia — OpenStreetMap extract (Overpass, 2027-01-01), ~750 m around
// the J. Roy Rowland U.S. Courthouse (32.5403596, -82.9033879). Local meters: x = east, y = north.
// Geometry is delta-encoded in decimeters (see decodePts). To extend the map, regenerate these
// strings from a larger Overpass extract with the same encoding.
const PACK = {
  bg: "VR8Zy4-c_rIdw6zdQr|nTheatre Dublin,a314 Academy Avenue,kcinema;VI2QB3PaQqZ1n_1Y4FgL6kP1zcV4-3T9GcY4C2F5DcV4y6Bfm8-2J7EgI6z3Y7|nJefferson Street Baptist Church,kplace_of_worship;TX2IK2L6R2O1T3L2vE5LcE9W3vK273;_K1yQ2G5E2X3y9F5F2;_nwW2X2U6xbN4W2V6;R5CE3J2M6N8x3M2N6;L4AT3P2U7_fF5Q2T7;TrEC4CfS5Z2W7BfR5;XlSR4P2W7_9J3S2R7;DvMP5x3w9Bcz4y3Z8;FvUL7G5NcVaN4Q4XaCuScR4wbRbZ4F5Mc|nJohnson Street School;G8--5O4E1V2QaP4D1;YiKP6E5HdK9Q3z5Md;DI2WJ5Y6Vh-cw5jU1y3A1N5AeP3J1n-1;Fz2ET5N2Q5HaT4M2L5;HY2Qx5Ocw5J6-fV5F2W3J9T6P2;Zy4-I5EaDqCoE9B9YnQ1kvI2;FI4O-5y4xb-iY6x4yb;JS2UF6z5CdHjF7G4zbw7S2sx2;RH5K_3O9G4JbWoLbD5G5JbZ3V1A9Xj-5S2;VR5AU3P2M6NpFaS2J6;XP6W-3Y7W2B2w6V7V2;xw6-B5I7S2z2S5H7R2;BC5OD5x2I4G4w2N1C3J9L4O3N7;DV6YN4K2x8Y5U1B1U3S3A1H1G4;HK7IB3G2H6EfE5D2K6;ZX6OA2F7wlFdN4O3_9_1lW1F5-2uA2J6EaM3y1x3-by4F1-3;zN8UZ2y4_8C6S2z4A9;HK7IS3y8-7x5y5x8_7;xT7Ix4w3F3-5C5_2I3;LX4S_1D6WhGhy6z4SbV8z3J2w7N8x3Y1D5H9F3C1J3P3D1W9Pr;FM5Cx1-aG4Fd-x1ZaB4;PK2JmX8yjPcV5Q1L3VeT67bA7Hf;PR5BqC4PaKgK6D4Qa;RE4LU2V5IeVuHcy4X9S5I2w4X9M8I3z2I5;VZ4XV4CcI4B3S8_2x1x2K5W6M2P3-9L7T2V1-4J8z3;xO5Vz4Rd_4AazrSdy5;DY5BZ3J7YiO5E2J3S8xcT4YaNr;Tx7LD4J4-9I2y1O7xhQ6Y2DdYtFaN4s_1_aX4Y1z4W4A2G7Lg;JQ7BR4y7E3DcCqx7B3;PR6BO5GbW4_cAuHbZ4;FV4RS5J6UgxiT6-3DaM3G1K1X3E4Q1y1R2;RC4JN6F1M3G2uF3S8zqX9U4Fc;_y6Nw8O3X9L1J3EkD8I5AdE6L2U4KbJ4U1P1R3F5C2V1J4z2sJ1L3j5D5A2I3E1B3-8;XC6Xx9V5_7WfBbU5-7;zP6_N9A4H3G5M6x4E3;xV5PX9xfy9R4P7K2J1x1T1C3X1iuM9T5;P-6HPaKbT9K6K7JbS9C2M2X5-4LdPfW5X4|nFirst Baptist Church,kplace_of_worship;HE8LVaObIaNaQbNbFa;_O7RGaL7OaH4x3O7Na;PW7DT9z3M3P3B3y3L3|hC2;BK8TV8N1S4K3A1R2W7L4L1kX1P1fpK2xfx5M1H4T9D3-2T8;zT9_L8G9K3Y1Z4y5Y1_1I5L3F1z2O5Va_3;BBaZU9C9S3J5IdB9T3;BPaZA8Y3N8C8S3X3O8;PZaRF8Y3L8A8S3X3M8;HYaJP8V3E8z9B4W3B8;_DbPV8z4y9z6V2A4_8;FNbZZ8V5O8N8R5S4X6G3C2C1R1;HPbRy8S9O3F2-5P9N3;VxbNF7qx2Z2z1A2T5WbK4_2W7;zVbVO7L9K9X3T3M9L9;PZbXV7R8S8B5z5W8R8;FCcF_7X7W6z6X6-7X6;NTaxw6O7N7R3P3A2x2GgygR9U9;_NcZW6Ed-4X9MqV8D37mDbz4EbBuW6M2;ZWbRY4N1y8DeV2O1Z7;JJcPI4w2T8w5C1_1U8;HXaLx5I7W2_1C5A4O1O2R6UbM4Z3Ia-2A1R1C4L3F1H4KbZbN4Y2L7X6P2z3C8Z3N1|nDublin City Hall,ktownhall;ZwcHX3F6WtV8X1C6Tt;LMcPR3R2ObZ8z2U2Jb;_xdLT3z1A6x3fdI2X7J1O1N8;PEdNy2y1P6F2bI2NeE3geH2SgS2j-3y2cV2Ahx4jdM2;zWcV-1x1-4F4ry1x5|hC2;VFaHK2V3y8V9P4Y3_7;xNbxH3WnW4U1L8M8U1pw4w3kz3KfLdV2y1z5L19h-2B4rL4wmN6H18D1z8R1C3HfG5y1eX1X6J1|nFirst Baptist Church of Dublin,kplace_of_worship;FYd_M1G1L7W9U1H1I7;MU8WN2G3z9IiO6F3A9;AG9Qx3T1-4HlN7U1X4;AS9EP2YeQ5_2S7VeR5;CS9-B3-1J4S7E3Z1M4;WC9GQ3M1H5EaU2J1I5;OM9OK4J4CbJ13F7Z2N27_2O7H2E1Z7XeaF3V3L1mF6tX16Z1sfA3cC7W2V2I7A5w2y2M1S4ew2Z4;OT8AF5R2W6ZaB4Q2V6;yG8QT4Z2E8xfF5-2B8;SF8IK5Ygy6R6IiC4M1tQ2xlL7;WX7-_6-4NcQ7w3Z4Qc|nJackson Chapel Methodist Church;UG8wA7E4X9I6S2D4Y9;YBbKP5A6xfMfC6x6yf;wxaKz5G2L5CowaD2K5|nCitgo;E-9-Q5G3B8-gW6H3C8;yNbyL3VbMuR6L2I1T3HcR4-cLx1G7U2N2S6;yGayG3S9U3N2Q6L3F1D4-aB6J2;OMcOZ4Ch_L1UbA4BhwM1;YXdMP4C9PrGkQ6XaSw1H3x1k_1V6D2w1_2;WQb-M8B6UfT9T3C6Tf;ML9-V7S3JbSaI3P3Ib;APa-S7pU6B7rsT6;SM8LL5D9AnK9S3H9KnC4S1x9QmzeL5AaFpzi_6T4-bNp_9tE2R4V1E1x3_2B1I5Fd-3O1UgZF1;-Y9Tx3VcR5D6QdQ1mN3W7RiF8y4Z8l7M6FeY2G1K6BeMiG8J1E3A9A4;yxbzZ2Q3AbTbW3P3zb;UJ8Zz9M4w2R4KaL4_1;yM9LH8ZcydB4z4Wcxd;QU9BE8y4C4VgGgx4z4;AHaVX7zfEiz5B4AfDi;YDaXy7L4x4IgFhM4A4;OXaJy7L8SaX4V3M8Ra;GBaHE6LiN9K6DcKiO9;-F7VN9z5UdFbD4M5Pen7W4ZcQcS4B5Wd;yV8FM9N5N2-9FlO5O2;UG9N_9K5-2BbGkJ5Z2;OH9Xz9CbJkK5-2BbMk;YzaHM9C5S2zbMkz5R2;-RaXB9FbQjF5x3GbPj;MFbZV8S5A3TbUkP5z3;MSbXN8I5W2DbYkH5X2;ONaPI8ycLkO5E3xcKk;QZaFL9Q2B5wew7R2E5;yHaBV9O2B5Oe-6L2C5;WV9HBay3x5UdG8x3y5;OI9BIaw3L5-8Y4x3K5;CF9zMajbF1K2z3P1H1S2B4B2y6JbY7A4;wB8XAb-2_4E9G5Z2w5;Sy8NIbP3y5N8_5Q3x5;OO7ZTbT2G5x8x4U2F5;EA7BwcN2W4_9H5Q2T4;SC6FxcI300C3H30|hC2;Sz6JPbU5I1D2S9T5F1;AH6xLc0QbN400Pb;GY5BTa-1V9S5A1Z1S9;YX5JBaL4y9x5L2M4x9;YE5VJ9W4z9E5U2T4A9;Kx5xw9K4L9w5G2J4K9;A_5HU8O6U4R3-4N6T4;Kw5_FaD6GcT7Z3G6Fc;UB4VFaW4z7y4U2T4y7;QR4DBbCeK4H2E7zeJ4;UW4DJbIaC3N1W4Faz3;WA5ZIcH1AcZ5juB8L4fg_3;-A3DzeE1w3x4Q1_3N9IaD4S2Q6;EY3HJdJbO3H2N7E5P1uS2y6X1;Sx4TQcF800P7G80;-y4HJcP7faJ5S7g;KB4XwcR700X4S70;yR3XCdMb00y7Lb0;EY2ZTbH1Q4J8H2G1P4;Ix3FxcS4K1P4MeT4L1;IZ2zWazlT3S2ReM5w1L1A8wg-2M1B8MjO3T2AfT6D1B1M6BdH2;-S2HzcD2C5N9_3E2B5;U-1JJcy7y2N1G5_6_1;WQ2DZ9W3R6-7K4V3S6;Sx3PPcK900A5J90;AY2PZcM8R4y4G7J8U4;wB2JAd-7G4J3C6X7F4;yV1HLdP1E3T2F1T2O5Z4J2I4V8;Et_TdKa-3B2Y5JaZ3;OE2DMeU4E7JaS6N2V3K2N1D2H3;EK2xDeK2U2z3W2A1G1Z3M3P3x4;AY2DOdFaC5R2H5EaB5;SnNTcK3_7A7w3cQ9;HP1VcY4RbOeE6w3x7Gey6_aYpHe_5A3F7|nLaurens County Courthouse,kcourthouse;lTdSbI5FaAmRbH5|hO6,f,nJ. Roy Rowland U.S. Courthouse,a100 North Franklin Street,kcourthouse;KJ2__6WgxlGb-8Vgyl|nDollar General,kshop;VSbNs3aA7W2lS1Q7w3B2K5JqBay3P7|nChurch of the Immaculate Conception;ZzbChW2z7SdI5V2y7;DRaMn-2Z6SdU5X2Y6;JCaEuY2_6YdQ5V2-6;BO9UjB2y5P4Z1C2x5;TA8-dZ6J2J1-1TcF4A2D6N1z1L5YfX9H3C1J3Q200x2N2ry2x6Y2Z3Y40Q1R4IaM3A4_bO2Y10K2E3y1sz10W4T2U7S9G3A3_8S8-2X7QmBaN3|nFirst Methodist Church of Dublin;JU6UG1K8Y2T1Y4J8X2;LD6UN1B2S4Z6B3C2R4;zL9MW2G6Z6Y5E5H6-6;BJawA2O3Z9E6E2N3-9;_GaAV1x4S9T5H2y4R9;FzbIL1B3w8_8L3gB1N4V1S2V6;PHb-x1W2Z6Gky8V2w7;BJbA_1P3w8R4z2qV1X5P2Y2B6;JNbSE2Z2U6zbV4-2R6;TXaUH2w6A2X1E5_5z2;TIa-O2J2O4T5x3I2L4;HKcUG3-7S3z2I4X7P3;XMcSM3K8w4J2-4H8_3;PYbEQ3L3G8J5D2M3F8;NPbWX4x2x1C5NaQ5S2Z5wcL3R1;BPaKJ4N9yaP2J2y2z2Z2T2O7Z7;HybSQ3-3z7K7y4_3A7;JPaIP3A6A3H3S6B6x3;PEayC4L1Q1P4D4I6V6I6W5X4E5;Hza-H4C6P6O4C4z6S6;PN9yN4X4K6L5z4-4J6;TGcAy5A7I3D4Y8z7H3;FTbYG5F1K3B1dN3M9x7N2W4_c;BZawz6RaybT3N3U5Z5N1N1-4x5;PQaYI6J3w5X3P2I3_4;_MaEJ6Q5C4T3-4T2_1B2Y2X2B2;LZ9Sx6D6Y6Z3N3C6X6;VS9KG6_5M5P4_4M8R7y3G3J2E2;XJ9SN5O4E4L4U4N4B4;DK9I_4G5R5O4C4R2-2K1G1P2W2;_J8UT5K8-8Z3Q3J8Z8;FS8KG6MaY6P3K5LaX6;FI9A-6E5P4-4K5D5Q4;LU8SF5V2-2E1A1R2W2V4N4M5T5;Bw8SR5D1U2L1lB1O2P4x2K2F5;X-7MO5D6P2C1T2T2B1U1z4w9Y3;HZ7SY4A5G2_2Q6z5F2;NS9WA3Q3U3J8-7P3T3;RN8IF3-1M1J6E8X2B2O2D3P3V2I2x3O4M3;VD8Ix4T4x5A4V3U4A5;Xx9WT2I3J3y6Y5H3I3;XX7EJ6K5G2x2Y4L5F2;NIdEX3_aZ3A3N8wb-3;FZdUw4M2N6KbE4J2O6;VweUz4QcO5D4I9R4z2w1B2X7L3;JPdWy6S2F7Y5A2P2G7;TEdSL5A6A3T2K5z9P4O3X6-2M1;BWcAx5x3M7Z9Z3y3N7;_NcOF7O2T4M7-3N2U4;NBcGM7G3Z8M6K2F3Y8;xUbGN7O6O2_1w5N6N2;BzcCD8J2W6L2rD1K3L2rM1B4z1bC2z6;zwcSL8S2H5E6y3P2I5;xK8UO8WkydNaQgVk_c;BY7SF8GlAeX5S8XaD7-2H4HaX6;PX7KC8U6RaEgAaT6Sa|nAdvance Auto Parts,a111 Prince St,kshop;ZC8MZ7Z1W4B9R3-1T4;XK9I-7W1L4y5y2G1z3G7w3z3Q7;zR9AE7w5M5L6Y5_4L5;RXawz8U2x8G4K1jU1M2qB2G6;LAbWW7H2-4N6x3I2Z4;xZaSS7M2N4G3W1L2O4|hC2;PxbML7M2F5C5K2L2G5;RzaMJ8G5C2F2U5H5z2;LK9OU8N2G5R6z3O2F5;NX9SO9w3L6-6A3Z2M6;BHaEC9-9E5J2M4_6R3y1Z1Z2N1;X-9IxbCaLfAcY7DaMf;XI8EyamrE3E2L7UaBdx9-6X9;Tw8GCbQ9BeEcE8N9Ae;Hx8UKbA6E4D2E3HdB9O3B5E7w5;Pz9ZE2O2RdEnG4R2GeT9V1V1S9H6B1-1Da;PV7TC1J4ydNgN5K4xd;JP7BM1J1G4J2p9uJ9z3U1D5;PN8xM1K1x4Q4O1I2V6y8U2P1Q4T2tD2G6;LR9_6U3HeW6U1H2K9h5D1w5;NHaJu-4HaS6A3Z4Ia;FGdxlw8K1eB2Q4sD2ycPcF2;xAdN4P1E8xbB2Q1D8;TUdCkE1N6SqA5H1y7x8L14h;VCdKz1L3KeL7V1M3Je;XWc-C1K8U1x3KeJ8T1;ZWdSsjw5K3evG7R6ruF7n3kZ4;ZxeMkH1U6TeZ2A1L5O2iez2S2iiP2C3klK3;FJeXjjA3Rbz2A1X5I9S1fU2;zXdPnpy5X2bz1M7L7z1S1_ay3e8N1;DJdDiz1S4_4B1A1R4;HVdZz2tW5_4psV5;TMeQU3qV2V2nsz3y2iC1J4x2hE1J4y8A2L1K5P1dN2K9;xz7MZ6M1NfW5gL1Of;BO7SQ6E8I6N3O4x5X3M1_1B3J2;NK7Kz6D2w6H8x3C2_5;FL7-J5y2Z6Q3y1hW1Q2oN1C5;D-6KQ5F2ply2N1hW2_7O4O1H1Y3l5;LB7OU9y1J1K3K2T3E5H7B5U2V3;FC8zz6K9U3N4IbX6R2A2H5N2v;NJ8Pw5V9SpX6R2S3D9n9I6Dg|nChrist Episcopal Church;PE6HZ1H5EfJ2pZ3CbVgX5Y1D5X2vA8VmOgW5hO1;xW5RA2KvybL6GiJv_a;PH5xcN7MlZgX5O7Ll;LN4H6L1Q3HaD4O1P3;xD4LA2weXB1IaU3B5yeE6E2B3S8I2sw3z8K3E1N8Gn;xP1DX2BcQw1_ax4G1J3x3z1vO2L3D1pE2WfW5N5UeJF1FfW5NfY5C2E4DbT2x1I2H6C7S2x4WaI7U2w3x8y4M1kN1E3E1E6Xg;ZZ1TM3-2w1nE2W5y2gD1Q9K3B5GeJiL6;ZB2Rz3N4V1O5ZdO4U1;TO3DS3CfE6x4U9BfD6;BC2-y1M9DnG9W3L9En;V3Sz1z7wjXsRadE1Z6N2C1B3H1fY6DiyaS3H1Q3KhK6sH2;LL4GA7_1O4A2uZ1K4Flz9-3_8;Lw5CN6IfK6_1W4HfJ6;_W5-S6T2G6_hV7W2D6;DS5Aw6T2Q6-1qN2A6H2vT2S6x6L2A8Hj;BL6Iy6w3LaE6W1_2Ka;FF6GP4M5A2F3E8J5z2;H-4XdA6FiAjG6pM2M2spK2GaI3N3UaxhN5pO2;ZI6QB7_6SaT5T3-6Ra;xL6GI7Q7Y3Z1W3R7X3;VU5G-7A3L6OfK7N1E3_3X1N1C3;zA4EC8w7LiybA4N3K9Y8I3H3w9;BB3yV7dE1P2vkT1F3D1E2X5Yaw4x1Y2A1eH1O3;VA3OG7W2T5O9Q4X2U5;TV3CA7E3Z6W6A3Z3G8N2B1kH1;zw4AS6A7A3x3G6X6_2;ZV1YS7N4GbT4X1I1L3L1jC3V7;BV1Gz8I2LaI6K1H2Ma;HL1CB8E3F8-7A3J3Q8H1fB1-2L4T1G1H3;Dw1yy8K7Q2z4IbH7P2;BR5CT8Q6VfG4U1R6Wf;DL1PR1Mh_I1If-5T3S9E6I2F8GlQdC5M3X8A7S2cx1KuQb_7OkPcV4F1K3;ZpXO4HdQw1RjZ7K2V5M3I1I3B8U2A1y3L7xdD5G3z8C9U3C1x3;VI1VH5A3B8UpO9z3E8;XE3TJ4G4PbOa-3K3B9E6G2R7Uk;xL4ZZ4U8znHhL6z1cJiV6A4ZaEnS8sO2C1bCcM4U5QhV4O1C8y3A1K39sW4Yeva;zM7TX6G3Z7Ay1yeF3-7;UrD4w3R7W5E2F1I3w9K3R1E4;OQ1VZ1SP1yiJ1w4W3I1V3WaH5X1F7SkIew5_1U5BiH6V2-7w6A2cz1O2sB1C3UeA5_1O5_eB5L3waFqB9S5BgL9F3-9zsTiN6|nLaurens County Jail;-z3HrybQ3z3M9xbP3;KG2CE1MaE4R5-dD4R1O1Z3B6L2;YU1AL1A3N7G6Q2x3M7;KdwB2z3Q7ZcD5A3P7;L7MM2M2N6wmA8X1-4T2vjQ1;MrGz2_6WfX3R1w7Xf;w5UU1K1X3SlA8I1P3W5C2Z1w5Z3J1tK2;-mAT2Y2J7Q9U3X2I7d3V2G7R4V1Y2F7;wK1yX2D3WbF7_1E3Vb;QY1CM3Q4ReG7G2P4Qe;AG2yX2kR1H3B1A2V5Eby4R2K7;GM2-F2ux2I8Y3D3-6BbD5E2V4;Qw3w-1H3Q7Z3T1oR1N3N1Q2X5;-J1EA2w2R5UaY3x2Q5;UB1OS1Q2N7U6G2P2O7;YjwsA2x5U5I2z2y5;IB3Ux3U2F8w2kY7VnIbS3PaCw1;QX2CJ3Q1V5YfM4P1W5;GM2yF4OfS5_8Coz7P2S1R4P4R1kP1V3J1;CW1YO4L4-bN9N3K4Zb;Y-1KF4B3jjK3x5tE2NbC8M1;wJ1Oz4w3R6w4W1_2S6;WB1SU3O4U1N2Q6L4T1;QR1w-2M6U2x5UbL6T2;SA2Ez5I7O2D2I6HaR3A1_2Y2y1;yH1W-4G8C2V1W6F8B2;-w1IT7O1P3J1jS1_3C9Y3J2S5x5z2r-1;CW1Cx6w2N5EcG4_1O5;U-1IS5E2J5y9W3B1U2w3E1z1Q2;yB1UP5w7A2T1U5x7B2;iWM8J2S8P5L1O1P5l5sz3;DnAP8A4Z9U8O3F2S5x4R1T1G4;V9EN9J1U4x8L2K1R4;RdKX9B3U6D8X3A3R6;JpEya-5K2z3M7DbR4K2X5G5C2;Xz2yS9Q2B7O5-1L1C4y1cx1y3;Fy3SW9V1Q4F5x2M1T3r9-1T4M4U1N1W3;Bx3-X9G3sz1w4D3r|hC2;TB2OAax4-9T4X1y4Z9;VX1KGarM7J5jsL7;XQ1ULaIaM4z2W4JaJ4;Pw1IRaY5S1_1Y6Z5R1;S8IX9A6O2Z1Q4VcF5-2X6Q6U2;J4yDaw3R6U6w3_2Q6;x2yJbI1B3Q3O1E2D5O5I2R3K8;WqOLb_3G9N7D3w4F9;KB1GQbO6O2Z5AfN6L2;AkYYbw4B2C2-3_3C2|hC2;I9YEcy1L5w5ux1M5;GhIPc3O5P556N5;E2wVcT5U2H2Z4S5T2;DhACdG4T4E4U3F4W4;NA1CWcrK1J2J1W2R4w8U4Z1E3;N_1MAcKb-7N3-4HbX7;_F2-LbC6y5B3W3z6x5;TT3QCbQ4y3P9Ge_eZ9S4Z6IaW6;RA4OVby8C5F3y5x8B5;x_3CNcE4H6E5M3D4G6;TU3YXcE5N8C6S3D5Q8;_K3EzdK5X9A6G3J5Y9;Xw2-JdR7EbH2P1ly1Z2Z1qB1N2T1E3T4L4x3J1y2_7L5M4N6G3C2w1L1E3C2tK1W2Y1vK1E3C2A2z3;xx2ywd-5C3T2y5Z5B3;PL1YMdM5y3z3O5L5x3;RN1CHdR3O5V6J4S3N5;LG2APcw8E5R2y4_7B5;ZW3wB9K2L5y8M3J2M5;P_3Iy9V2S5T5X2W2P5;zW3AT9x3A7L3L1C1P2F3J1-1L4;yI1-y9ny2G2oD1O3Z2vX2A8x6z2W4Td;EU1MD9D4G9R5N2E4F9;Gw1YXapO6X3dcx3J15cL3;AP1SWaw6Y1T1M5_5Z1;AK2yO9B2A5R5H2C2z5;IG2SV9N1M4V7P2M1L4;UI2I-8M3B7I5O2N3C7;S6DO2KA1Sdz6AgJA1Rd;wC1xx3Sdy5z4YaRdx5;WW1TI2KbHvwvAbR2G7O1ix3I8-1mP7WkxhB6Y1z5;GN3ZM1Q1H4DeF5G3T8IkO7V1-4G7U2z3C8;EC6HI1BbWqL6R2lO1z6L2sx2_5L2E2D5P3L1w3B7G4W1W5Xd;MU4DhCW1ylB5yePvJbZ5CgBkF7R5SfXfT5C8DmK9I3;KN5CuoD2HaN3W3xbQbw4_2W8K9C3H1-3K8Y2J5WfH5V1A1D3NeR4;-E4Gz1F2K5F8J3G2J5;Ew4SX2O9Bo-eW5NaSqxaZ3w1L2;QV5OV2yH1KgJawrBmJ8z1W2x8x3O1B4TcV4;wL4QJ3G2N6K8Y2nC2IbY3L1I4;MP4OQ3U5K2T3W8T5H2;yR4yx4U5M2N6AfT5L2;YT3YY3P2W6Na_3O2V6;QY3GC3I8Y2_3Qbx5T1z2y6F3z1;UA8YB1SaymT8A4H3X6Z5W2B2N4D7K3x5Na;SA7PaQjY7V3K9PjX7;KR8zB1Cf-5X2G7Q2w1V1O4J3H1DfKC1HeP5;EE7wN3weW4x1y3K1gx4SbJ3B1_4EeA2oB4-bNgT5L4wdI1g_1S5F7L2y7xkT3F1W3VaycC4;-C6Ez5A4E1B2A7B4D1;WT5MU4W5A2R3-9V5z2;YK5-V5J2vW2_6Q5E2N3Y8B3D1;CD5AV5I4S1N1y4H4R1|hC2;-G5QL5x3O7_2B1A3N7;EJ4yy5F3w9P7T2E3_8;MA4G-4B2G6R2tX1Q5z5T1y4Xb;-M3QU4F3A8Ncx5-4zcA5y2P1y4;KI3YO6Q2uo_1M5w2J1Y3C1cV1w5PcL4M1F4I3C1;II4AY6z7Z2y2X4A7-2;Iw4KA7Q1P5w8E2P1Q5;YM4IM6tM3J4z1uL3|hC2;WW4WC7V2I7V5B2Y2H7;EX5MQ7K2T4-5-2H2U4;IU6Oy6L3A8V4_1M3z8;GJ6QZ7C8W3T1U3B8V3;QZ4KE7O4Q1L2-6N4P1;yL3wE8ybQ3T1E5xbN3;AX4SA9L2W5xcB5M2V5;UY4-L9I4N9U5Q2J4O9;IH5QE8J2y9R5L1M2x9;CC3ID7M5U1_1E6L5T1;wO2wX7w3A1uJ2I6I2J2M6J9L3;GA2yW6w6sF1Y8_5r;yC3yW7D5Z1O2_6G5-1;UH1-O8S1F6K8E2R1G6;WB3KV9D2y6L6F2jW1H3B1W2Z7;Sy3yD9W5U1X1w6V5V1;GM3YJ9S5y2Z1A5P5z2;KV3OP9w6Q2R3K8_5P2;O_5wV9U5I2L2w6T5F2;MD6wyaC2D5A2sy3L7E4S1D5Uc;CW6CxaL3Q7L5J2M3R7;wW6OHaM2P5y6Q2J2Q5;QB7YLaw1Z4I7M1v-4;MO7OKaE6O1V1K7D6N1;QU7wVay2F6w2kO1R4I6A2P3wb;wA8WDaA3A1F1K3x3z1|hC2;EZ7EPbI3Z7E5E2H3-7;wW7AHbB6MgZ5D2-3NaH1fE2X5;SF7YCbH1fkV1y7O2H2M6R5x2;SX6GGbY2VaR1dgZ1U9O2F1A5X3v_1Q7;OB6UNaF2I6X5z2G2H6;CT5SNaV3T1w2z4-6E3T2Y5B3L1;II5IFaT4GaV7N3U1T3M2A1w3N6;OH4wCaqD3-1gmR2L2lE1X4U5K1T2Ya;ED3KQbK2H7y6w2J2I7;AB3wUbU2K1F1O2T2H1|hC2;WT3IObN2A7-1mT1W4J6F2G4Zb;Qy3GFbB4Sbz3z1y1Z2v9C3T8;CC2GDbY1z5E6C2V1A5;w_1MwcU2N7C5W1T2Q7;GU3EUcX4-bN8J3Y4Zb;MT3SydK9S3D1A3H9R3;OZ3yZcG1N4-6w2F1O4;MP4WKdN2pfO1J3z1mZ1N3B1w1x3O9y3;YR4wNcw7Y2X1I4Z6X2;wZ5wycz7T2U2X6S1kU1H4E2sw2x5w5-1X1W4X1n;YD6ATbY4W1N4AcX4X1;WS6GJcM2V5I6Q2J2Y5;SI6GUcI7y3z2A5N2x1V1G4V4_1;WG5CKdz5MbH5H2A5Lb;QI3ESdR1nz2S4H6V2A4D9A8O3;GpURcO641K5P63;O9wCdG6sx1-6D6r;-pyTdQ6E1vK5R9T1mP3w3i;AkW_dQaO2tU3x6L19w1L4x1;WoYLeN1S6F8Z1Q1R6;Od-OeZ1K8T9B2w1J4M5E1u_3;Cw9CKaE4FbWw1EcF4Gb;MW8SxbK4DdI5U1B1O3O6C2D3S9;IAb-M7WbTsWaI4XbUs;Ewcw_7OcBtUeE6NcCt;UCa--5T5MdL5F2S5Ld;UZbMI6O8NkQ7A3N8Ok;CM1EZdY4-1D3-7X4_1;Cx2wLeY1J6G7y2X1K6;SO2SJeV3C9D5z2Y3B9;JQ2CHeD4w7z4L2sL1xcF7C1Z1x2D1W3D6S6w4R1U2;RC2yLeJ5w8L4x3K5_7;D_3wCdK8U5B3S4L8T5;zG4IZdQ8A6x3E4P8z6;XX4ORaT8Qcy1oV1Q2C3C2Z2E4J3H2V1S2J8V5w7_9O1y1E6_8c8C2z3;HO6Kw9w6W3F1y2G4U2D4M6V2V1B2I3L7V4;FK6WT8Q1R3Yh-7R1Q3;FP5yE9zw1OL1V4B3Cw1NL1;xU6CBaz4C7xdH7Y2Z4O9K5G1D2;DX4IMcB4Q4T7Z6A4N4;FJ5KWcU3L4U5S4T3M4;XN5Wwdw4K1N1G4_3J1|hC2;HW5CDdO9K6X2E4N3J2rG1x6x4;z-aPM6_5-5JcDcU9R9CaAaR3S3;PF4ZQ9F5Y2z1z1BcO6Z3D7S9D5_2N5NdG7H4Z7K4J2J4x8X8F1D4X7G1z9C8J4ScY1Y8V4_6VcU8T4O6wcS6N3w7WcI4F2E5O9NiyazaLiD8K4bQ2L2I1J1U9Y3y7K3g;_F8ZB7_2I6V9L4y3J6;RW8FP7B2M6Y1kF2Y6x9Z2K2H7S2uw2x6;FP9JI7w5T9Y3-1V1O3y3M1z3E6;P_9LS7C5PayaW4H1Y2R2F1V3W7;PzaBx7w6G2J2A6E1gz1W2K4U1Z1-4J4T1R1I4Z8L3U4_bQ1m;HBaBI5Y8Z8E3J9H1F1M1F4U3E1E1E1D1Q3I1G1x2y2z1I3B1C1v-2B2A2D2O6X2Y2;zI9JE5N4Ubx5Z1O4Tb;RW8NT5D3E7_bD5C3D7;xK9_E6y3XaI6U1_2Ya;BW8TU3B3-7BbJ4uF2z2pM1P3K2uq_1|nDublin Carnegie;F-9xUaQ4DdU6I2X1E5-bC4V2-7|nSaint Pauls African Methodist Episcopal Church;BV9LDaY2X6K5C2X2-6;XG8FzbG3RaO5S1H3Sa;_E7_XbY2M4H7Q4X2L4;FN7ZPbP2S1H2R3O2R1|hC2;NG6T_bx9O4T2F5y9P4;zG6zNbK2H4w7W3H2I4;VA6RZbE8w5x3w5D8x5;Rx6__bI4H9Q4A2F4I9;RW6HHcG4T1C2K5B5w2rz2q9;TR6xIcW3X1K1-2V3W1|hC2;HN5PDdO9M4L2E5N9N4;JX5DFdW2L4S4W2V2O4;VD5RVdI9-4V2E5F9Z4;VH4BOdy7_dy5M2H2S4E1kN2y5H1lz2E4;NL4z_cJ2E5_7P3K2D5;JO4JRcJ2M5P8T3K2L5;Hy5_HcW2T5SbS5V2U5;_D4ZBcw2T4KcC5V2Q6x5z2oX1;VN3xYbH2I4x3P1I2H4|hC2;XZ3DNdEaW3jS1G4Q1Z1C5HaX3kL1F4P1;NH3Jxdw2N4A4Y1etU3Q1lO1Q3O1_1M4Z3T1dsx4V1kJ1;xT2TRcex1F3H1Y1N4C4W1etS3M1lQ1S3M1x2-4;LD2PQcY6K2_1O5X6L2;PA3_KbC2R4U5S2D2S4;JQ2XNbW4S2T5EaV4R2;ZZ1HWaO2H5A8W3N2I5;HE3BPaE3X7A8G3D3Y7;_C3zDaz1w3B4J1A1x3|hC2;JP2POaB3M8H6H2C3L8;xF2NAahO1X5x2E3Z8O6G2H1W3W1kF1O3;S9BG7H4K8zez7H3S6psTdZ6S4x9K1P1I1T2w2w1ivE9Dayay5y3_5U1X1QgI8_2Y5F1K1D1M2-gO8S1M1B6w7;MA1JJ3xvJay5XeyvKa;LjZG3K1T3D3B1y5JdK2uy1X2SfY5N7wk;W9xJ4_6-hFcR4y3_7R3J1M1V3A4O1I2z6;SjRL9KaRdK3O2y2T2C1uG1T1-gQcH5C7U3W2T5Q7H4D3J2G3;wnLPaK6w3R1Q3J6x3;D4XLbO2y13cS2A1N2A6D5z2;DtFT9SaC4V1O4H6J2rC2F4R1;Ly1VF9y1D2Y9Q4Z1w4V4D2H1W2J3P1C2P4;DG1ZP8A2X7-7y2z2-7;JK1LL8WbA3F1-4V7_1dU1x4x1;xw2NC9Y8S3B2w5V8T3;RQ1XL9D1E7P4pkT3D5tiJ3;xU1_xaS9M3x2Q5R9N3;XL2zU9I2P5A4U1J2Q5;xbDB9-3Y1B2K4Z3X1|hC2;z8FLeY4B5W3O3X4A5;O5TJeW4-3E1N1S3-2F6U7L8Z6;X6_KdO5-2L3K6N5Z2;NaJRcV4X2Q2J4W4W2;Oz4ZR7I9ZhWX1UuG1L2M8I4H9-h_8P4D1M2;KM5LC5C2V6MgG5B2U6;-Z5xx5H1O4T6Z1I1P4;CR3JX5E3D8IeM5D3G8;KI4DY3A3P8wgS5D1K3x3x1X1C5;OQ2F-3G9U3X1S4F9T3;IPbT-1eV1Z3rC2D9Yc-2P2yb;USdypFkSQ1N6L2E9_nqaG8LlFdx5mZ1_1nw2D5;S-eUN2LoD9N4Wb_aB4E4Za-4Y1Q3J9A7S2ex1U5A2apShS6;WBbLT6G5G5ZbSbZ3_3Q8J8F1F1;OWaFI7y4J4K4y4z4K4;GA8DU8Q3O1J1A3P3N1|hC2;IQ6DF8Y1N3C5S2Z1O3;GRbMy1G2L6-7W2F2M6;KL5AvH4S9PhX7I4R9;H-2I7XeD6A4N9YeG6;LS3RnNtVbG6NfOtWb",
  rg: "yx5JMpJeEdDG2AH2zrSsZ9E6X-1wA1JvYfHiyeLW1OY1HE2SA2LaIfz7SbJrMO1FI1QD3P4M8RtwD2|4|Rowe Street;OObJ4VewvBcww1|4;PF9TY9PqZf|4;WkfB6yh|4;MD4xMbJvQ_1FR2EH3|5|South Jefferson Street;AG3RAdCB1zb|4|South Jefferson Street;MD4xMbX8P5X8B8T1T6L1H9X2HaL5Fc|4|South Jefferson Street;LP9HL3_pEY1Xl-I1_pOV1L9yiRdOuN6IdDcItJkyG1BhAsz-1QE3Xy2yP3FH1YJ2|4|North Church Street;xGcNm_5K7D4y3P2y4B1Q6K1Y9I9wo-3KblC8Z5Qd|4|Crescent Drive;RK4VZ1xS3wM8ZiQF1TiUI1|4|Roosevelt Street;C7XNiTL2yR2BjIgBuWkz8I6z8I7D6U8xr-T1ZpMO1_-2-F6B5E7|4|South Church Street;SQ5OzaBqKR1JoGV1_pAS1|4|Indiana Street;HI3II9QX2YE1CJ2wv|4|Wolfe Street;GL5LX3w2M55K6B2U5Rw2SU4|5|South Washington Street;EzlLCtF2UdZG3UO4PP2UN3_L1-_1Nx1AK1zH2Kx3JjEI1PI1OF3RuEB2xD1QX2NgOi|4|South Washington Street;HZbIP1CQ1WpOfSbM-1yZ1AcW9|4|Mincey Street;AV5-K2Zx1YM2LuWC2JpKZ1ZmIN1XbWuJw1QP3J3AfH2IfF2wF1_1IhD2M9_3SaF8YcXD1YT1|4|North Decatur Street;LH5BFcYF4QB2|4|Arch Street;E_2yA9Yz2EnOhE8WW2ID1Mz1Oh|4|Ga Street;IT9CD4Fx1SL2|4|North Truxton Street;HDdUK4CN1YoWnMhSC2Sy2|4|Sawyer Street;yE3JM9UC1AlAU2QN1|4|Hughes Street;XH1SWb-8EgK9W7McQ8YiE5OF1O1|4|Stone Street;OxdG-2_uSB2PB1UM2P4QeX1O9vQ90SdF5ShD4AaN3Y2T8Q1JdJ1XfJ5|4|Rodgers Street;LV6PZ2GQ3EN1|5|West Jackson Street;Hxl-B3-jY2Qhx3wC1FhWcN4-iL4ImeCE1C8yU1-fGA1Kd|4|North Drive;SQ1wMcIJ2Gy1WY2MD1MY1SqwD3KM1|4|Alabama Street;Y-hNIeLy4YE4Jw1MD1JX3YC4TfOrPT2SE6|4|South Decatur Street;Ey9SZ9TiEJ1HpGS1PK1UM3H1McE4ShD1I8Z7Qd|4|Ohio Street;IA1AGeSz2GuK_2OF1MU1MnA6gG1S2MbE5Q6w2M8y1Wu5I5F1G6N3Q4X4U6BdI2Rb|4|Tennessee Street;GW5RAdKA3SW1CZ3WJ2|4|Williams Street;LV6PZ2zvMK2|4|North Monroe Street;MTe-I9FK1RlDI2Ly1XC2XtDG6DU2|4|Gaines Street;OTaOW1Bw1QI2|4|South Truxton Street;_5PsTjYK1|3|East Jackson Street;EA1WeXa5Ta-1|5|East Jackson Street;SL1XEgPx1GY2Rx1CF2_dWvFO1wV3Vp-x2|4|Lawrence Street;RPgRS1QF4Aw1SC1Ig|4|Tucker Street;BGlME4CS2AhOB1Ia-x1yfM_1Yx1Oy5QP2IL1Cr|4|West Moore Street;WH2Q-3NY2QS6xcKuP6Y4J8A2Z6aJ8I1P9Y2N6K6LqCF1BN1U_1zE1MT1BP3WX4|4|North Washington Street;VL4RG8F8IhV4EeHH1KA3BhwF1|4|South Monroe Street;X_bLY6Vy1yQ2|4|Brantley Street;ZHaDJ7IB2Sw1WU4-z2YO2wy1WJ2wx1|4|West Madison Street;_K7U_4YG2Sw1|4|West Johnson Street;TJ3PE4Zw1WG2|4|South Lawrence Street;RU1ZM1SO1Gk|4|South Jackson Street;WkfKfGf|5|East Jackson Street;XZ8PKmAL1CE1YC3WL3G_1WV1QS2EM2SD3SK1|4|Smith Street;QO4NAoX1wK7D1GE15K-1lSiX1SlD5In|5|Martin Luther King Jr Drive;DM6MU2QH2Qw1|4|West Columbia Street;PPbBZ3BbSQ1|4|Maiden Lane;VBkLsKw1A6Eiw6KnUfQlWgYgWaOnwaQJ3UsA9S3|4|South Drive;ZX4RFdGE4GC2|4|Gladstone Street;OE6xUeJ9WhJ2K9H2Ao6AcD1O97ybtQaD6WpF8QjT8MhZhyvHP1GR3z8YkR4U9RrUx2JnCR1|4|South Franklin Street;OzfEA4V2J5B_1Lw1_F2Tz1BZ3xT1xI2Dw1HX2XE1|4|East Madison Street;Y5QwdLH1MY1|4|Horne Street;Ey9SZ9G1J3eZ3V1T3Z3D2TA1JcXkZ8NA1JkHD2XvVH2Nv_X2_D1LR2ZB1|4|East Columbia Street;Ly2VsPx3EZ6HbInLdUnXgWnBJ1IY1zH4Mw6By2OV2XJ2YI3|5|North Jefferson Street;GL5LX3F4Z5L4Z3TP4V_1|5|Martin Luther King Jr Boulevard;I7Cz1zx1ZgBQ1Ll|4|North Jackson Street;GE2KRaWJ5WH2|4|Florida Street;zA5Kw6CO5WI2OI2Ew1|4|East Johnson Street;NC4PY6Sr-H2|4|Telfair Street;wy8wL3Tw1YM2Bx1QC2ZsWQ1|4|Bainbridge Street;QB8ZK9KH3Ox2|4|Schoolhouse Lane;QeOgBew3X7w1D62xcH2Fbz7x7_7H7V9P2x4H2z5_9Zc|5|East Jackson Street;Ly2VsynP3KkkwhC3Qdwaw8U7C5Ia|5|East Jackson Street;NQcwA3OU1CpGmwkUvAw1AlykycWcYS1CR1|4|Prince Street;xX7UzaWQ2QX1Gw2ML1YB3AF2EmIe|4|East Moore Street;V-bLE2OK6EU2IH2Wx1|4|West Gaines Street;UiBB6DoIw1NrM_1PnIQ1V9Ak|5|South Jefferson Street;UiBB6Fx1BiFjV9JhJ6RiV3F9P2TbR1xbL2NcX4HbD6Rax7x7D6|5|Martin Luther King Jr Boulevard;AV5-K2YE2yw1IR1CoCH2WsCH2OqUmW9|5|East Jackson Street;EA1WewG2yw1|5|East Jackson Street;xZnBYiS2-7y5G6yS2OO2YsyvSM2yJ2QgOgMF2OJ2-w2Iw2UmEkWv-tKS1yV1|4|Academy Avenue;RSw1LS8IEfKJ3SW5YH1Aw2Wd|5|Bellevue Avenue;LV6PZ2F9y1DsJ5xeJ5|5|Bellevue Avenue;zJ8JD3Cf4Ibhw5k|5|Bellevue Avenue;_5PsMx1Cc|4|South Jackson Street;IIbQP6Svwd-bW5Q5I1M3vOjzN1|4;QeOgD7Qi|4|North Franklin Street;LRdXI4wjzK1N6B5X1Z3IaHoygLe|3;xFdZF4wiTH1JbF5|3;PPbBZ3EhzE1IaVg|3;OxdG-2CsTZ1|3;YzfWA4E5T9SvVD2L1J2T8D3PI1Ja|3;PF9LB4X9Am|4|North Church Street;LP9HL3IC1-7|5|Bellevue Avenue;I7Cz1xowP1JY1ML4DvSC2B7IeJH4QY5|4|North Franklin Street;EK3YK1Jy1UL2|4|North Washington Street;WH2Q-3RM5xJ2|4|Gaines Street;V-bLE2Db-N1|4|Maiden Lane;ZHaDJ7zkSK1|4|Rowe Street;RN6FVtUcI2M5K2S2O2YdUtSdQoG3O7IK1UR2-P2AJ4EH2EE4Mh-s-E1ED2|4|Jefferson Street;D-aXAfyI1-qynIdEgAcOdycydOdYdOiW-1wy3CeWhO5U5|5|Telfair Street;EK3YK1YG2yw1|5|East Jackson Street;MrJgR6-f|4|South Franklin Street;NJ7DD3EfW4W4W4|5|Bellevue Avenue;U_1RZ7YhCdPbyf|3;QN2LM7MaT9McE9|3;DH3DQ7C3NalP4_1D4Z45_5T1HfDaPbLbzbY6|3;RM4H_8Iy1BmYdA8G2W2G1M5ZdKt|3;_V3LI8-fZ9M6d|3;ZB4RQ8MB1To|3;N-3xH9RnJC1T1P5Z3T8H4P5znJc|3;KE1Hw7J3Of7w5eK3S1w5E6M9|5;y3zM51zjx1P5_1P6|5;Px1NzaYK1ApKP1MH1|3;ZX2HS5GF1KdFkEM1|3;zI5E6EsGcJ4U9|3;XL4Oi-7ZgC1R1-2B1Mw1MdS3qwbt|3;PA4Iz1Ge_u|3;F_3YnQgU6y8Tj|3;BB3HI1Sy1Of|5|West Jackson Street;Ny7RY5xfwz1J6P2AfBz1|3;PN7RV4ycy5A1I2AsQb|3;_O6xJ3_8J3UaZp|3;PT6_W3Y8U3|3;NB7PQ4CfRy1|3;xU7FY4H2vN1V3X4F2yeHw1|3;xO6VG4OezA1|3;Pw8x_1G3J1EgS64G2|3;ZI7LT1-3u|3;Fy8J_1L3G2X8S2J46ZcB2J5X1|3;JC9Ly1O8xj|3;_-8N-2-38QuA7|3;ZI7LT1R2gTfF5D1T2|3;BS7NZ1C4V9|3;zW9XG1OeDx1fN1F2F1W2Z8S8_j|3;JI9BR2V3X1x1D1dV12X1K4N9|3;XS9FO1N9x4rH18H1EbHnI2ly5C2|3;JY7BT2kV4jZ3aL1|3;Fy8J_1S1c|3;ZM9_C1Q9HkW1Z2|3;Fy8J_1Y5Tn|3;LB9F-1Q1V60H2V1N9W1T7A1N2M1F2E2r|3;wgTY5B6B4|0;Oy1RH6Y35|0;KtXD6V5Ua|0;ynXX5x4fX1k|0;ScNS5K4B5z1v|0;S5Tx6P34|0;W9Zw6N1D1N2e|0;E8By6A1P2|0;I9VA6w7Ra|0;IgLL6Q1D2-23w1y1|0;-lVM6W6K4|0;yw1ZH6P2y4|0;UsHI6W5m|0;KC1XH6O17|0;QnzZ5hE1|0;y2Px6r2|0;QK4RVbH3EdP5UgT9KkBbyk|0;Ww4XJbU3Fc|0;OA4BWb-8g|0;MJ4RVbA10|0;Ww4XJbx7IlZ5Gc_aCjL9SdBN1EY1BpCt|0;SM3BP9N4-6|0;AI3DI9JiYmV1C4xeIh|0;WF2V_7F6y8|0;Qz2JS7z2i_1E1xkCovA2J2Ce|0;Mz2TT74G1|0;_nPH3OnxU1|0;LeZB5DgGD1B6Wd|0;ZA1VM3-cC5|0;JE1LE3M3F8|0;JE1LE3Ub-4|0;RsNz3S4x8|0;JE1LE3DtGx2|0;LM1HR1MiBJ1G1v|0;NP1xJ1y3F8|0;BT1HA1Q3R8|0;RB2BD1MeW2|0;RB2BD1z5Cd|0;NW1ztI3D7|0;NY1Now2N4|0;Z_1ZgI3P7|0;VG2_pYay9|0;hDU5O1z46B5fx3N1J3H2T2ZsHgJdF5DlZ4|0;LL2HD7VnD5Ze_4HgBaH2vX29z3kZ2I1P1U1|0;Xy2JB7PcZ1|0;FR3_I1hQ1Bo_9|0;ZL3_V1EG1Wi|0;VG2_pxH1Hh|0;VR4NU1W5_e|0;ND4Jz2QnK9|0;xK4HR1M6xe|0;xK4HR1T7B3|0;_L4ND2K8A4|0;NM3PU1T4Qb|0;ZL3_V1jI1|0;BM6JA3Cw2Ys|0;Lx7JU2A6xg|0;VR4NU1Bx2Fr|0;_S6XP2W6Ng|0;_S6XP2LaN4|0;HX6LE3Cby4|0;IhHN6L2gR3vxy1zjLcL5_mL6|0;HW1_M7XdN2|0;DE2NP7XgR2Rk_5BcP5XgHcNaX9R7L9Rz1_T1|0;JZ7TYcCbCcKeIjUaEhAfUm|0;ZF6BRaS5y8|0;JC6NxbZeHoVaRfDbHfHcHd|0;Vw6PVaP5Z7|0;DA6zJaC5W6YqSI1A8AcG2S2K1A3eS3dU3|0;FU4Dw8U4Y6|0;NDcJL4y8U1Z2wd|3;L_bRJ4A5V3U3zfZlH5_7Sj|3;NQcFO4T8B3|3;DEcFI4-7A2|3;TCcXO4-7-1lE3|3;FRcJL4y8-1|3;DJcLJ4w5C1|3;XTcVB4G3Lcy8U1|3;LIcNM4-4A1|3;HPcLR4Q7O1|3;THcZP4w5y1|3;JQ3xV6SgI5GA1Of-S1EfCrAbSpO8-C1ygGV3SP1SU1wpSeS8SgwdKjwi-fMj|1|Dublin District;yEaD9wD1UN1-fyhGrMnGhUbMlUbwE1MiAJ3AJ1|1|Georgia Central Railway;yEaD9TkBjPkZdLD1LkFJ2TuVI5NG2_M2Hy1_E2Lw1ZH2xw1ZA1zkJw1_kPD1_uNx2NX1_O3DG3TR1JF1BvZfNgx6NeN4_iX4LF1F6TW4LfJw5xfVFbZC1LA1P6Pvx8ZoH7LBfxK5NtV7Hox4Zz1D4PK3H8FY1Z7BqP6PrD6Zw3FozXz1NI9NQ1HcZuT5Jt_1_n5FnuRy3I7JL4wczw2E3PS1-5TB1A1FH1L4FH1zbDU2FpxR7TH2FUcZU3VK1He_K1TmZJ1_rFR7xI5Nx4Dz4BP1PvNU1NpHV1_e_kX3Xz1x5JpH1XF2Bb_H2VixoZaH-5BE3TB1LfxsPa|1|Georgia Central Railway;CN4DE3JmDcJQ1Jm_iT5|1;SiTF5AF4GX1|1;Wx3LD4Cvwa|1",
  ag: "park:VGcED2Vh-B1Ry3BtTN1x7y3JqO5Djy3T6OrKfAz1AawY1Of|Stubbs Park;parking:PN1KhZgyD1MJ1Kj-6xg_z1Hfwa_m;water:CI3-E6G4y4Q4w1E3Z1iP3tN4X1x3P3J1T3bz2y1P1M25A3",
  sg: "_NhIZ1Q18O4y2G7iE7hGcZ7y6x6I4J3w3F1M32-2kE3C2E5M5W1w3U3w3E3K1W4cy7dQ5O2AmA6E6Q3y5U3w5C5w6W2ydG4Y74K4E1;L-3ULaI5S7UcIaYaWeE8K6K5G6-9Y9QlAiM6U6-9Y8UcO9Uew9U7G1A8V1uiObN3I7R3yeX9y7H4YbB2U7x3CmzdI7_2y8tA4O1KbsC3H1G4T3C3X5pBdkJbO1P6G3F4w4N1I6V4C8X8MvXqM7xbM7HcM7D8-5D2A8z6-az6Q6rAb-1SaO5K10AdW4S9K6O9EaO7G4C7G5Q7Y2E5C1C6C2WcU5ycC7MdA5U5A4S6Y2GgK4IaI4-7I4U4Y4IcGaQ9y5Oey5S9A6QdS6Ufw5y9O1C4jU1H1GiT9GrJ5;EU9FG5yaW8y6G6G9-eSbwgS3C8O5U8-6YeA4KeP1y9W1W5B1-bw9C9WeqC5-2U52E5A1K9Z4KaTlUbDbyaV1Aa8wm_2IdA3Maw4A9C1U6T3Y5R5U6N5S8R3C8kC69G8P5E9_8wcBgY5z7-7TcG8J9Y5N7M3Z9-5z7W6N5Y3R4K7Vb-8PgG8Va-6XbG7J9Uo_sO1L5;MP9JJ5U4A3;O-6FJ6UQ1EfO1w1IakKa-5W9y9;YT6BL6S6Y1;WA4BY7wqQnyy1SewnS6;O_3Zw8E5U4;Ey3zz9GtCy1;IZ2XE9Y4U5;x3H_bMuAnWN1EI1AgAj;V8TzcU5I4;Vy4NIeSf-7MA1ClA7-4AgG9-9W8KaK5yhWaA9I4;DF4BLeK6Q2;zM6xIfA8S3Kbw4I6C1KbC4EpKcE8I3;DS6XKfA6W2;zDaPwiwH1UlGjOhGkCfIiOhYbS9;LO7wM5E7wb-2M3M1y48O3G1-2U8UcA1G1W3y2;_S7-F5M4y6;zJcMY2GaI3U58ykI5UdcMeS2Ygy8Q8Q2y9W5S6U5-6S4WdCcC9Qay3C8MbK7;JQcKW2G7y2;Lx4WBaw3-9;zX4SP8U1M1O5G1M6G5A7ScG3w7ky8w2Y4D1I9",
};


// Per-building accuracy data, same order as PACK.bg.
// h: height in meters of the main roof (for stepped buildings, the lower roof).
// s: l = measured from USGS 3DEP lidar, e = estimated (returns over the footprint are tree canopy),
//    g = estimated (2018 lidar shows no raised structure on the footprint).
// top: upper roof of a stepped building. r: stepped | gable. ridge: long | short axis.
// eave: eave height of a gable roof. parts: upper-roof polygons.
// n/a: name and address. t: other occupants matched inside the footprint (Overture Maps places).
const META: any[] = [{"h":10.1,"s":"l","n":"Theatre Dublin","a":"314 Academy Avenue","t":["Connection Church Dublin"],"ns":"OpenStreetMap and the Downtown Dublin directory venue page: Theatre Dublin, 314 Academy Avenue.","nc":"high"},{"h":11.9,"s":"l","n":"Jefferson Street Baptist Church","ns":"OpenStreetMap building name.","nc":"high"},{"h":4.7,"s":"l"},{"h":3.6,"s":"l","n":"Moon Agency-Farmers Insurance","a":"111 E Gaines St","ns":"Overture Maps places, matched to this footprint. Not rechecked against the downtown directory.","nc":"medium"},{"h":4.5,"s":"l","n":"Collective Therapy - Dublin","a":"113 E Gaines St","ns":"Overture Maps places, matched to this footprint. Not rechecked against the downtown directory.","nc":"medium"},{"h":4.7,"s":"l","n":"Mariner Finance","a":"203 N Franklin St","ns":"Overture Maps places, matched to this footprint. Not rechecked against the downtown directory.","nc":"medium"},{"h":5.6,"s":"l","n":"Smith Dixon Law Group, LLC","a":"205 N Franklin St","ns":"Google Maps and Overture: Smith Dixon Law Group, LLC, 205 N Franklin St.","nc":"high"},{"h":4.0,"s":"l"},{"h":5.4,"s":"l"},{"h":6.7,"s":"l"},{"h":7.9,"s":"l","n":"Johnson Street School","ns":"OpenStreetMap building name.","nc":"high"},{"h":6.5,"s":"e"},{"h":3.7,"s":"l"},{"h":7.8,"s":"l"},{"h":5.6,"s":"l"},{"h":5.6,"s":"l"},{"h":6.9,"s":"l","a":"301 N Jefferson St","t":["Dublin Outdoors & Powersports","Myers Equipment & Supply"],"ns":"Overture Maps places located inside this footprint. Not rechecked against the downtown directory.","nc":"medium"},{"h":5.4,"s":"l"},{"h":4.4,"s":"l","a":"112 E Johnson St","t":["Serena Fluker, Lpc","Luxury Liquidation","Frugal Queen"],"ns":"Overture Maps places located inside this footprint. Not rechecked against the downtown directory.","nc":"medium"},{"h":5.1,"s":"l","n":"Family Dollar","a":"304 N Jefferson St","ns":"Overture Maps places, matched to this footprint. Not rechecked against the downtown directory.","nc":"medium"},{"h":4.3,"s":"l"},{"h":5.1,"s":"l"},{"h":5.0,"s":"l"},{"h":4.4,"s":"l"},{"h":7.1,"s":"l"},{"h":5.2,"s":"l","n":"Bestcare Counseling Pc","a":"304 Roosevelt St","ns":"Overture Maps places, matched to this footprint. Not rechecked against the downtown directory.","nc":"medium"},{"h":5.2,"s":"l"},{"h":3.9,"s":"l"},{"h":5.7,"s":"l"},{"h":3.7,"s":"l"},{"h":6.2,"s":"l","n":"Pitts Toyota","a":"210 N Jefferson St","ns":"Downtown Dublin directory and Overture: Pitts Toyota, 210 N Jefferson St.","nc":"high"},{"h":5.6,"s":"l"},{"h":10.6,"s":"l","a":"105 W Jackson St","t":["Bar Bridal","Acres & Oak Kitchen","Company Supply","Citizens Bank of Laurens County"],"ns":"Downtown Dublin directory: Bar Bridal, 101 W Jackson St; Citizens Bank of Laurens County, 101 W Jackson St Suite B; Company Supply, 107 W Jackson St. Overture places Bar Bridal inside this footprint and Company Supply about 6 m from it.","nc":"medium"},{"h":5.2,"s":"l"},{"h":9.8,"s":"l","n":"Bank of Dudley","a":"200 W Jackson St","ns":"Downtown Dublin directory (services): Bank of Dudley, 200 W Jackson St. The Overture place point is about 6 m from this footprint, which is the nearest building.","nc":"medium"},{"h":8.8,"s":"l"},{"h":5.4,"s":"l"},{"h":4.6,"s":"l","top":9.4,"r":"stepped","parts":[[[-316.1,-159.5],[-318.0,-156.0],[-310.0,-154.0],[-306.0,-166.0],[-309.0,-168.0],[-314.0,-168.0]]],"a":"212 W Jackson St","t":["Lynn's Counseling & Consulting Services","M & M Counseling Center, LLC - Ezekiel Mcwilliams, LPC"],"ns":"Overture Maps places located inside this footprint. Not rechecked against the downtown directory.","nc":"medium"},{"h":5.5,"s":"l","top":13.2,"r":"stepped","parts":[[[-394.1,-195.0],[-394.0,-192.0],[-378.5,-185.9],[-378.0,-181.0],[-371.0,-179.0],[-368.0,-186.0],[-372.7,-187.2],[-373.9,-191.3],[-364.0,-216.0],[-368.0,-219.0],[-374.0,-220.0],[-384.2,-195.3]]],"n":"Fred Roberts Hotel","a":"306 Academy Ave","t":["Joshua E. Kight, Attorney At Law","Emerald Ease","The Latin Phoenix Creperie","J Keyton Salon"],"ns":"Overture: Fred Roberts Hotel, 306 Academy Ave. Downtown Dublin directory: Emerald Ease, 306 Academy Ave Suite 101; J Keyton Salon, 306 Academy Ave Suite 100. Google Maps lists Dublin Downtown at the Fred Roberts Building, 208 Roosevelt St Suite 201.","nc":"high"},{"h":4.4,"s":"l"},{"h":4.0,"s":"l","a":"108 S Monroe St","t":["Dublin Farmers Market","Rosie's Handmade Ice Cream","Modern Mane Salon","Mighty Metal Worx","Shelldon's","Krush Daiquiri House"],"ns":"Downtown Dublin directory: Rosie's Handmade Ice Cream, 108 S Monroe St; Modern Mane Salon, 112-114 S Monroe St; Mighty Metal Worx, 124 S Monroe St. Other occupants listed here are from Overture.","nc":"high"},{"h":5.3,"s":"l"},{"h":7.4,"s":"l"},{"h":5.6,"s":"l"},{"h":6.9,"s":"l"},{"h":2.5,"s":"g"},{"h":4.9,"s":"l","n":"Betta Focus Photography","a":"317 Telfair St","ns":"Overture Maps places, matched to this footprint. Not rechecked against the downtown directory.","nc":"medium"},{"h":13.2,"s":"l","n":"First Baptist Church","a":"405 Telfair St","t":["First African Baptist Church"],"ns":"OpenStreetMap building name.","nc":"high"},{"h":7.6,"s":"l"},{"h":2.5,"s":"g"},{"h":3.4,"s":"l"},{"h":4.9,"s":"l"},{"h":3.2,"s":"l","top":6.1,"r":"stepped","parts":[[[-500.1,-426.0],[-492.0,-423.0],[-490.0,-430.0],[-498.0,-434.0]]]},{"h":5.4,"s":"l"},{"h":4.2,"s":"l","a":"112 Rowe St","t":["Kannan V MD","Fordham Jackson D DMD","Right Way Flooring"],"ns":"Overture Maps places located inside this footprint. Not rechecked against the downtown directory.","nc":"medium"},{"h":4.3,"s":"l","a":"112 Rowe St","t":["Surendranath Kavuri Md","Laurens Pediatrics,llc"],"ns":"Overture Maps places located inside this footprint. Not rechecked against the downtown directory.","nc":"medium"},{"h":4.3,"s":"l"},{"h":4.8,"s":"l"},{"h":5.2,"s":"l"},{"h":6.9,"s":"l","a":"108 Rowe Street","t":["Tomlinson Pharmacy","Good Neighbor Pharmacy"],"ns":"Overture Maps places located inside this footprint. Not rechecked against the downtown directory.","nc":"medium"},{"h":3.3,"s":"l","n":"Southern Internal Medicine, Llc","a":"106 Rowe St","ns":"Overture Maps places, matched to this footprint. Not rechecked against the downtown directory.","nc":"medium"},{"h":5.0,"s":"l","n":"Melanie Gunn LCSW","a":"508 Academy Ave","ns":"Overture Maps places, matched to this footprint. Not rechecked against the downtown directory.","nc":"medium"},{"h":7.2,"s":"l"},{"h":7.5,"s":"l"},{"h":3.7,"s":"l","n":"Crown & Glory Beauty Salon","a":"428 Academy Ave","ns":"Overture Maps places, matched to this footprint. Not rechecked against the downtown directory.","nc":"medium"},{"h":6.0,"s":"l","a":"508 Bellevue Ave","t":["Dublin Foodland, Inc","Scooter's Coffee"],"ns":"Overture Maps places located inside this footprint. Not rechecked against the downtown directory.","nc":"medium"},{"h":5.1,"s":"l","a":"418 Bellevue Ave","t":["Hunt Brothers Pizza","Valero"],"ns":"Overture Maps places located inside this footprint. Not rechecked against the downtown directory.","nc":"medium"},{"h":5.3,"s":"l"},{"h":12.0,"s":"l","n":"Dublin City Hall","ns":"OpenStreetMap building name.","nc":"high"},{"h":4.6,"s":"l"},{"h":6.5,"s":"l","n":"Penny Manning Mackey","a":"503 Bellevue Ave","ns":"Overture Maps places, matched to this footprint. Not rechecked against the downtown directory.","nc":"medium"},{"h":9.0,"s":"l"},{"h":7.1,"s":"l"},{"h":5.9,"s":"l"},{"h":5.2,"s":"l"},{"h":11.5,"s":"l","n":"First Baptist Church of Dublin","ns":"OpenStreetMap building name.","nc":"high"},{"h":8.8,"s":"l"},{"h":4.8,"s":"l"},{"h":4.3,"s":"l","n":"Wash-N-Vac","a":"618 E Jackson St","ns":"Overture Maps places, matched to this footprint. Not rechecked against the downtown directory.","nc":"medium"},{"h":5.1,"s":"l"},{"h":3.8,"s":"l"},{"h":6.1,"s":"l","n":"Dublin Sign Company","a":"620 E Jackson St","ns":"Overture Maps places, matched to this footprint. Not rechecked against the downtown directory.","nc":"medium"},{"h":4.8,"s":"l"},{"h":4.2,"s":"l"},{"h":5.1,"s":"l","n":"Ricks Glass Company","a":"105 Bainbridge St","ns":"Overture Maps places, matched to this footprint. Not rechecked against the downtown directory.","nc":"medium"},{"h":8.2,"s":"l"},{"h":9.0,"s":"l","n":"Jackson Chapel Methodist Church","ns":"OpenStreetMap building name.","nc":"high"},{"h":6.0,"s":"l"},{"h":5.2,"s":"l"},{"h":5.8,"s":"l","n":"Citgo","ns":"OpenStreetMap building name.","nc":"high"},{"h":9.9,"s":"l"},{"h":6.6,"s":"l","n":"Dublin Auto Outlet","a":"606 E Jackson St","ns":"Overture Maps places, matched to this footprint. Not rechecked against the downtown directory.","nc":"medium"},{"h":4.0,"s":"l"},{"h":6.7,"s":"l","a":"702 E Jackson St","t":["Moss Curtain Motors","Middle Georgia Mechanical Heating & Air","Lee's Produce"],"ns":"Overture Maps places located inside this footprint. Not rechecked against the downtown directory.","nc":"medium"},{"h":6.1,"s":"l","n":"Dublin International Market","a":"708 E Jackson St","ns":"Overture Maps places, matched to this footprint. Not rechecked against the downtown directory.","nc":"medium"},{"h":5.9,"s":"l"},{"h":4.7,"s":"l"},{"h":4.6,"s":"l"},{"h":7.6,"s":"l","a":"305 S Washington St","t":["B. H. Hall Ready Mixed Concrete","Hall B H Ready Mixed Concrete"],"ns":"Overture Maps places located inside this footprint. Not rechecked against the downtown directory.","nc":"medium"},{"h":9.7,"s":"l"},{"h":7.8,"s":"l"},{"h":5.4,"s":"l"},{"h":5.2,"s":"l"},{"h":5.1,"s":"l"},{"h":5.2,"s":"l"},{"h":5.1,"s":"l"},{"h":5.0,"s":"l"},{"h":6.6,"s":"l"},{"h":5.4,"s":"l"},{"h":5.5,"s":"l"},{"h":5.3,"s":"l"},{"h":5.1,"s":"l"},{"h":5.1,"s":"l"},{"h":5.2,"s":"l"},{"h":5.1,"s":"l"},{"h":5.1,"s":"l"},{"h":5.2,"s":"l"},{"h":4.3,"s":"l"},{"h":4.3,"s":"l"},{"h":4.4,"s":"l"},{"h":4.3,"s":"l"},{"h":4.3,"s":"l"},{"h":4.1,"s":"l"},{"h":4.2,"s":"l"},{"h":4.0,"s":"l"},{"h":4.0,"s":"l"},{"h":3.5,"s":"e"},{"h":4.2,"s":"l"},{"h":4.0,"s":"l"},{"h":4.2,"s":"l"},{"h":4.3,"s":"l"},{"h":4.2,"s":"l"},{"h":4.1,"s":"l"},{"h":4.3,"s":"l"},{"h":5.2,"s":"l"},{"h":5.0,"s":"l","a":"403 S Jefferson St","t":["D&R - DUBLIN SHAMS","Krispy Krunchy Chicken","Exxon at 403 S JEFFERSON ST"],"ns":"Overture Maps places located inside this footprint. Not rechecked against the downtown directory.","nc":"medium"},{"h":5.0,"s":"l"},{"h":4.7,"s":"l"},{"h":5.0,"s":"l","n":"Thompkin's Soulfood","a":"116 Martin Luther King Jr Dr","ns":"Overture Maps places, matched to this footprint. Not rechecked against the downtown directory.","nc":"medium"},{"h":6.0,"s":"l"},{"h":2.5,"s":"g"},{"h":6.3,"s":"l"},{"h":2.5,"s":"g"},{"h":4.7,"s":"l"},{"h":7.4,"s":"l"},{"h":6.4,"s":"l"},{"h":3.4,"s":"l"},{"h":6.7,"s":"l","n":"Williams Body Shop","a":"410 S Jefferson St","ns":"Overture Maps places, matched to this footprint. Not rechecked against the downtown directory.","nc":"medium"},{"h":5.7,"s":"l"},{"h":5.6,"s":"l"},{"h":6.5,"s":"e"},{"h":4.8,"s":"l"},{"h":7.4,"s":"l"},{"h":7.3,"s":"l"},{"h":4.7,"s":"l"},{"h":4.6,"s":"l"},{"h":6.6,"s":"l"},{"h":2.5,"s":"g"},{"h":5.4,"s":"l"},{"h":8.6,"s":"l"},{"h":9.4,"s":"l","top":12.9,"r":"stepped","parts":[[[-62.0,-3.0],[-56.0,1.0],[-48.5,2.1],[-44.0,6.0],[-40.0,6.0],[-24.0,-31.0],[-46.0,-39.0]]],"n":"Laurens County Courthouse","a":"101 N Jefferson St","t":["Laurens County Clerk of Magistrate Court"],"ns":"OpenStreetMap building name.","nc":"high"},{"h":13.4,"s":"l","n":"J. Roy Rowland U.S. Courthouse","a":"100 North Franklin Street","ns":"OpenStreetMap building name.","nc":"high"},{"h":5.3,"s":"l","n":"Dollar General","ns":"OpenStreetMap building name.","nc":"high"},{"h":7.3,"s":"l","n":"Church of the Immaculate Conception","ns":"OpenStreetMap building name.","nc":"high"},{"h":4.4,"s":"l"},{"h":4.5,"s":"l"},{"h":4.4,"s":"l"},{"h":3.6,"s":"l"},{"h":11.9,"s":"l","n":"First Methodist Church of Dublin","a":"305 W Gaines St","t":["First United Methodist Church"],"ns":"OpenStreetMap building name.","nc":"high"},{"h":4.0,"s":"l"},{"h":3.3,"s":"l"},{"h":4.9,"s":"l"},{"h":5.3,"s":"l"},{"h":5.7,"s":"l"},{"h":8.8,"s":"l"},{"h":4.5,"s":"l"},{"h":6.4,"s":"l"},{"h":6.5,"s":"l"},{"h":4.9,"s":"l"},{"h":5.2,"s":"l"},{"h":6.9,"s":"l"},{"h":4.9,"s":"l"},{"h":5.7,"s":"l"},{"h":5.2,"s":"l"},{"h":7.2,"s":"l"},{"h":5.6,"s":"l"},{"h":5.4,"s":"l"},{"h":5.7,"s":"l"},{"h":7.0,"s":"l"},{"h":5.0,"s":"l"},{"h":6.7,"s":"l"},{"h":7.4,"s":"l"},{"h":7.1,"s":"l"},{"h":5.2,"s":"l"},{"h":6.4,"s":"l"},{"h":6.3,"s":"l"},{"h":7.2,"s":"l"},{"h":5.8,"s":"l"},{"h":6.5,"s":"e"},{"h":4.6,"s":"l"},{"h":5.5,"s":"l"},{"h":5.2,"s":"l"},{"h":6.0,"s":"l"},{"h":4.7,"s":"l"},{"h":6.7,"s":"l"},{"h":4.6,"s":"l"},{"h":5.1,"s":"l"},{"h":5.3,"s":"l"},{"h":5.1,"s":"l"},{"h":3.5,"s":"l"},{"h":6.5,"s":"e"},{"h":6.5,"s":"l"},{"h":6.0,"s":"l"},{"h":6.6,"s":"l"},{"h":6.0,"s":"l"},{"h":5.4,"s":"l"},{"h":6.3,"s":"l"},{"h":5.3,"s":"l"},{"h":5.2,"s":"l"},{"h":5.3,"s":"l"},{"h":5.7,"s":"l"},{"h":5.6,"s":"l"},{"h":5.6,"s":"l","a":"512 N Jefferson St","t":["Sherwin-williams Paint Store","Buddy's Home Furnishings"],"ns":"Overture Maps places located inside this footprint. Not rechecked against the downtown directory.","nc":"medium"},{"h":4.0,"s":"l"},{"h":5.0,"s":"l","n":"Advance Auto Parts","a":"111 Prince St","ns":"OpenStreetMap building name.","nc":"high"},{"h":4.9,"s":"l"},{"h":6.5,"s":"l"},{"h":7.2,"s":"l"},{"h":5.4,"s":"l"},{"h":5.3,"s":"l"},{"h":3.3,"s":"l"},{"h":3.9,"s":"l"},{"h":4.3,"s":"l"},{"h":5.5,"s":"l"},{"h":5.6,"s":"l"},{"h":5.9,"s":"l"},{"h":5.2,"s":"l"},{"h":5.1,"s":"l","a":"600 N Jefferson St","t":["Credit Bureau Adjusters","Tri Star Drug & Alchol Testing"],"ns":"Overture Maps places located inside this footprint. Not rechecked against the downtown directory.","nc":"medium"},{"h":7.2,"s":"l","n":"Painters Supply & Equipment Co","a":"601 N Jefferson St","ns":"Overture Maps places, matched to this footprint. Not rechecked against the downtown directory.","nc":"medium"},{"h":6.4,"s":"l"},{"h":11.9,"s":"l","n":"Morris Bank","a":"301 Bellevue Ave","ns":"Overture Maps places, matched to this footprint. Not rechecked against the downtown directory.","nc":"medium"},{"h":8.4,"s":"l"},{"h":9.8,"s":"l"},{"h":6.3,"s":"l"},{"h":7.7,"s":"l"},{"h":6.3,"s":"l"},{"h":10.1,"s":"l"},{"h":10.1,"s":"l"},{"h":4.6,"s":"l"},{"h":5.0,"s":"l"},{"h":4.7,"s":"l","n":"Dublin Gas Dept","a":"100 S Church St","ns":"Overture Maps places, matched to this footprint. Not rechecked against the downtown directory.","nc":"medium"},{"h":6.2,"s":"l"},{"h":5.2,"s":"l"},{"h":5.0,"s":"l"},{"h":10.9,"s":"l"},{"h":5.3,"s":"l"},{"h":6.5,"s":"e"},{"h":6.8,"s":"l"},{"h":6.5,"s":"e"},{"h":4.6,"s":"l"},{"h":5.8,"s":"l"},{"h":4.4,"s":"l"},{"h":6.5,"s":"e"},{"h":4.4,"s":"l","n":"Candlelight Motel","a":"513 N Jefferson St","ns":"Overture Maps places, matched to this footprint. Not rechecked against the downtown directory.","nc":"medium"},{"h":7.4,"s":"l","n":"Keep Dublin-Laurens Beautiful","a":"100 S Church St","ns":"Overture Maps places, matched to this footprint. Not rechecked against the downtown directory.","nc":"medium"},{"h":9.6,"s":"l","n":"Christ Episcopal Church","ns":"OpenStreetMap building name.","nc":"high"},{"h":11.4,"s":"l","n":"Townsend Brothers Funeral Home","a":"215 W Jackson St","ns":"Downtown Dublin directory and Overture: Townsend Brothers Funeral Home, 215 W Jackson St.","nc":"high"},{"h":5.0,"s":"l","top":13.9,"r":"stepped","parts":[[[-277.1,-74.0],[-276.0,-70.0],[-270.6,-69.9],[-266.0,-66.0],[-258.0,-64.0],[-248.0,-92.0],[-266.0,-98.0],[-269.2,-89.4],[-272.0,-88.0],[-271.1,-85.6]]],"a":"201 W Jackson St","t":["Domino's","Standard Tax Services Llp","The Exchange","The CBD Source","The Mulberry Kitchen"],"ns":"Downtown Dublin directory: Domino's Pizza, 213 W Jackson St; The CBD Source, 207 W Jackson St; The Mulberry Kitchen, 209 W Jackson St. Overture places Domino's, The CBD Source, and The Exchange inside this footprint.","nc":"high"},{"h":8.4,"s":"l"},{"h":2.5,"s":"g"},{"h":8.4,"s":"l","a":"132 W Jackson St","t":["Miller's Soul Food","Hello Sunshine Co.","Smith's Jewelers","Comics &!","Sapp's Jewelers","Lasting Impressions"],"ns":"Downtown Dublin directory: Smith's Jewelers, 130 W Jackson St; Comics &!, 124 W Jackson St; Lasting Impressions, 132 W Jackson St; Miller's Soul Food, 115 S Lawrence St. Google Maps lists Smith's at 130 W Jackson St with the same phone as Smith's Jewelers. Oatts Drugs, previously listed at 132 W Jackson St from Overture, is replaced by Lasting Impressions.","nc":"high"},{"h":9.6,"s":"l","a":"110 S Jefferson St","t":["Saltwater Fishery","Deano's Italian","Dublin Jiu Jitsu","Scoops","The Flybridge","Claires U-Neek Boutique","Maa Fashions"],"ns":"Downtown Dublin directory: Saltwater Fishery, 110 S Jefferson St; Deano's Italian, 112 W Jackson St; Scoops, 114 W Jackson St. Google Maps: Maa Fashions, 120 W Jackson St, which Overture places inside this footprint. Downtown Dublin directory also lists New York Fashions at 120 W Jackson St with the same phone number, so that is treated as the same shop.","nc":"high"},{"h":5.7,"s":"l","n":"Tapley Finance Inc","a":"124 S Jefferson St","ns":"Overture Maps places, matched to this footprint. Not rechecked against the downtown directory.","nc":"medium"},{"h":5.1,"s":"l","t":["Petals & Pastries","Moe's on Madison"],"ns":"Google Maps: Petals & Pastries, 107 W Madison St, and Moe's on Madison, 109 W Madison St. Downtown Dublin directory also lists Moe's on Madison at 109 W Madison St. Both Overture points fall in or about 1 m from this small footprint.","nc":"medium"},{"h":5.0,"s":"l","a":"117 S Lawrence St","t":["Emerald City Christian Center & Sanctuary","Worthyone Holdings, Llc"],"ns":"Overture Maps places located inside this footprint. Not rechecked against the downtown directory.","nc":"medium"},{"h":7.1,"s":"l"},{"h":7.8,"s":"l","a":"117 E Jackson St","t":["Laurens County Registrar","Laurens County Tax Commissioner","Laurens County Tax Assessor","US Federal DST CRT - Dublin","State Farm"],"ns":"Overture Maps places located inside this footprint. Not rechecked against the downtown directory.","nc":"medium"},{"h":5.7,"s":"l"},{"h":4.3,"s":"l","a":"401 N Jefferson St","t":["Garcias","American Deli","Smoker's Cafe"],"ns":"Overture Maps places located inside this footprint. Not rechecked against the downtown directory.","nc":"medium"},{"h":4.7,"s":"l"},{"h":5.1,"s":"l"},{"h":7.1,"s":"l"},{"h":6.5,"s":"e"},{"h":4.5,"s":"l","top":9.5,"r":"stepped","parts":[[[-243.1,-49.0],[-242.0,-45.0],[-234.0,-41.0],[-220.0,-35.0],[-214.0,-35.0],[-215.0,-42.0],[-240.0,-50.0]]],"n":"Black's Seed Store","a":"111 Roosevelt St","ns":"Downtown Dublin directory (retail): Black's Seed Store, 111 Roosevelt St. The Overture place point for that address is about 1 m from this footprint.","nc":"high"},{"h":4.9,"s":"l"},{"h":4.2,"s":"l"},{"h":3.7,"s":"l","n":"Praise Carrier Services Llc","a":"413 N Jefferson St","ns":"Overture Maps places, matched to this footprint. Not rechecked against the downtown directory.","nc":"medium"},{"h":4.3,"s":"l"},{"h":5.5,"s":"l"},{"h":5.5,"s":"l"},{"h":5.3,"s":"l"},{"h":6.1,"s":"l"},{"h":8.3,"s":"l","a":"210 E Johnson St","t":["Heartland Academy","Heart Of Georgia Driving School, LLCRisk Reduction & Dui Class"],"ns":"Overture Maps places located inside this footprint. Not rechecked against the downtown directory.","nc":"medium"},{"h":6.9,"s":"l"},{"h":8.4,"s":"l"},{"h":7.8,"s":"l","r":"gable","ridge":"short","eave":4.4},{"h":3.1,"s":"l"},{"h":10.3,"s":"l","a":"120 E Jackson St","t":["Courier Herald","Minute Grill","Red Dot Axehouse","Charles C Butler Pc","Boom Boom Tattoos & Fine Arts","Aces Lounge","Sea Shells Seafood Sports Bar + Lounge","Gilbert's Thrift Store"],"ns":"Downtown Dublin directory and Google Maps: Sea Shells Seafood Sports Bar + Lounge, 120 E Jackson St. Downtown Dublin directory: Minute Grill, 106 E Jackson St; The Courier Herald, 115 S Jefferson St. Overture places Gilbert's Thrift Store inside this footprint; Downtown Dublin directory gives Gilbert's Thrift Store as 222 W Madison St.","nc":"high"},{"h":4.9,"s":"l","top":27.2,"r":"stepped","parts":[[[-83.1,-195.7],[-85.0,-192.0],[-78.5,-190.9],[-78.0,-189.0],[-68.0,-185.0],[-63.0,-185.0],[-60.0,-191.0],[-60.0,-193.0],[-63.0,-195.0],[-67.5,-195.1],[-70.0,-198.0],[-80.0,-202.0],[-83.0,-202.0]]],"a":"200 S Jefferson St","t":["L&S Drug and Alcohol Testing LLC","Landmark Cafe and Market"],"ns":"Overture Maps places located inside this footprint. Not rechecked against the downtown directory.","nc":"medium"},{"h":6.8,"s":"l","a":"226 S Jefferson St","t":["Crooked Finger Brewing","Established Furniture Co. Llc"],"ns":"Downtown Dublin directory: Crooked Finger Brewing, 226 S Jefferson St. Overture places it inside this footprint.","nc":"high"},{"h":4.3,"s":"l","top":9.5,"r":"stepped","parts":[[[-159.0,-244.0],[-165.0,-227.0],[-162.0,-225.0],[-149.5,-221.9],[-146.0,-219.0],[-141.0,-219.0],[-132.0,-244.0],[-140.0,-246.0],[-142.9,-239.1]]],"a":"126 W Madison St","t":["Downtown Medical Clinic","Sweet T's Bakery","ACTS Direct Primary Care, LLC","Modern Cleaners and Laundry"],"ns":"Downtown Dublin directory: ACTS Direct Primary Care, 126 W Madison St C; Modern Cleaners and Laundry, 226 W Madison St. Overture places ACTS inside this footprint and Modern Cleaners about 1 m from it.","nc":"medium"},{"h":8.5,"s":"l","n":"Mackey Perry Prior Building","a":"213 S Monroe St","t":["The Ice House","Mission Bake Shoppe","Five Points Barber Shop"],"ns":"Downtown Dublin directory: Mission Bake Shoppe, 213 Telfair St; Five Points Barber Shop, 200 W Madison St. Overture places the Mackey Perry Prior Building and Mission Bake Shoppe in this footprint, and the Five Points Barber Shop point is under 1 m from it.","nc":"medium"},{"h":7.0,"s":"l","r":"gable","ridge":"long","eave":3.8,"a":"314 W Madison St","t":["Dublin Farmers Market"],"n":"Market on Madison","ns":"Downtown Dublin directory venue page: Market on Madison, 314 W Madison St. Overture also places Market On Madison inside this footprint.","nc":"high"},{"h":5.5,"s":"l","n":"Dublin Muffler Center","a":"200 E Jackson St","ns":"Overture Maps places, matched to this footprint. Not rechecked against the downtown directory.","nc":"medium"},{"h":7.0,"s":"l","n":"Laurens County Jail","ns":"OpenStreetMap building name.","nc":"high"},{"h":17.7,"s":"l"},{"h":4.5,"s":"l"},{"h":3.4,"s":"l"},{"h":8.0,"s":"l"},{"h":5.4,"s":"l"},{"h":3.4,"s":"l"},{"h":3.1,"s":"l"},{"h":4.6,"s":"l","n":"Tattoos By Cam","a":"206 E Gaines St","ns":"Overture Maps places, matched to this footprint. Not rechecked against the downtown directory.","nc":"medium"},{"h":7.5,"s":"l"},{"h":4.5,"s":"l"},{"h":7.4,"s":"l"},{"h":7.6,"s":"l"},{"h":3.9,"s":"l"},{"h":4.1,"s":"l"},{"h":4.8,"s":"l"},{"h":4.2,"s":"l"},{"h":5.2,"s":"l"},{"h":7.8,"s":"l"},{"h":6.9,"s":"l"},{"h":5.8,"s":"l"},{"h":9.1,"s":"l","n":"Paul Hudson Electric Co.","a":"208 N Washington St","ns":"Overture Maps places, matched to this footprint. Not rechecked against the downtown directory.","nc":"medium"},{"h":5.4,"s":"l"},{"h":10.8,"s":"l"},{"h":7.8,"s":"l"},{"h":7.1,"s":"l"},{"h":8.0,"s":"l"},{"h":5.9,"s":"l"},{"h":7.4,"s":"l","r":"gable","ridge":"short","eave":4.0},{"h":7.6,"s":"l"},{"h":4.3,"s":"l"},{"h":8.9,"s":"l"},{"h":7.3,"s":"l"},{"h":4.2,"s":"l"},{"h":7.1,"s":"l"},{"h":6.2,"s":"l"},{"h":6.0,"s":"l"},{"h":4.6,"s":"l"},{"h":3.5,"s":"e"},{"h":4.8,"s":"l"},{"h":5.3,"s":"l"},{"h":5.6,"s":"l"},{"h":5.7,"s":"l"},{"h":5.9,"s":"l"},{"h":6.5,"s":"l"},{"h":6.7,"s":"l"},{"h":6.0,"s":"l"},{"h":4.9,"s":"l"},{"h":3.5,"s":"e"},{"h":4.0,"s":"l"},{"h":4.9,"s":"l"},{"h":6.5,"s":"e"},{"h":6.5,"s":"e"},{"h":3.5,"s":"l"},{"h":4.5,"s":"l"},{"h":4.5,"s":"l"},{"h":7.1,"s":"l","n":"Greater Victory Temple Church","a":"511 N Franklin St","ns":"Overture Maps places, matched to this footprint. Not rechecked against the downtown directory.","nc":"medium"},{"h":4.4,"s":"l"},{"h":6.1,"s":"l"},{"h":6.9,"s":"l"},{"h":6.8,"s":"l"},{"h":5.2,"s":"l","n":"Wyche's Funeral Home","a":"306 E Moore St","ns":"Overture Maps places, matched to this footprint. Not rechecked against the downtown directory.","nc":"medium"},{"h":6.3,"s":"l"},{"h":6.8,"s":"l"},{"h":7.2,"s":"l"},{"h":6.1,"s":"l"},{"h":6.3,"s":"l"},{"h":4.4,"s":"l"},{"h":4.0,"s":"l"},{"h":9.8,"s":"l"},{"h":6.4,"s":"l"},{"h":4.7,"s":"l"},{"h":6.1,"s":"l"},{"h":4.8,"s":"l"},{"h":4.1,"s":"l"},{"h":4.7,"s":"l"},{"h":5.3,"s":"l","top":8.9,"r":"stepped","parts":[[[3.0,-110.0],[3.0,-106.0],[8.5,-105.9],[9.0,-103.0],[23.0,-98.0],[33.0,-119.0],[33.0,-123.0],[12.0,-130.0]]],"n":"Gifts Galore","a":"121 E Madison St","t":["W.P. Candle Co. / Creative Wellness Studio"],"ns":"Google Maps: W.P. Candle Co. / Creative Wellness Studio, 131 E Madison St. Overture places that address inside this footprint. The building name Gifts Galore, 121 E Madison St, is from Overture.","nc":"high"},{"h":12.4,"s":"l","n":"The Old Post Office - Dublin, Georgia","a":"130 E Madison St","t":["Alterra Networks, Llc"],"ns":"Overture Maps places, matched to this footprint. Not rechecked against the downtown directory.","nc":"medium"},{"h":8.2,"s":"l","a":"219 E Madison St","t":["Connection Church Dublin","TriStar Aerial Lift & Equipment Sales Inc."],"ns":"Overture Maps places located inside this footprint. Not rechecked against the downtown directory.","nc":"medium"},{"h":7.2,"s":"l"},{"h":16.6,"s":"l"},{"h":7.0,"s":"l","n":"Rawls Enterprises Inc","a":"103 S Washington St","ns":"Overture Maps places, matched to this footprint. Not rechecked against the downtown directory.","nc":"medium"},{"h":5.7,"s":"l","a":"316 E Jackson St","t":["Proline Commercial Services","Proline Auto Spa"],"ns":"Overture Maps places located inside this footprint. Not rechecked against the downtown directory.","nc":"medium"},{"h":4.6,"s":"l","a":"305 E Jackson St","t":["Hop In","Taqueria la chiapaneca  Dublín GA."],"ns":"Overture Maps places located inside this footprint. Not rechecked against the downtown directory.","nc":"medium"},{"h":6.4,"s":"l"},{"h":7.5,"s":"l","n":"Lovett Insurance Agency Inc","a":"409 E Jackson St","ns":"Overture Maps places, matched to this footprint. Not rechecked against the downtown directory.","nc":"medium"},{"h":5.4,"s":"l"},{"h":5.3,"s":"l"},{"h":5.8,"s":"l"},{"h":5.3,"s":"l"},{"h":4.7,"s":"l"},{"h":6.5,"s":"l","top":11.1,"r":"stepped","parts":[[[384.9,77.0],[385.0,81.0],[391.0,91.0],[402.0,86.0],[399.0,78.0],[397.1,77.2],[401.0,75.0],[400.0,70.0]]],"n":"Bigg Daddy Yum Yums Barbecue","a":"406 E Jackson St","ns":"Overture Maps places, matched to this footprint. Not rechecked against the downtown directory.","nc":"medium"},{"h":6.1,"s":"l"},{"h":8.0,"s":"l"},{"h":7.2,"s":"l"},{"h":5.6,"s":"l"},{"h":6.4,"s":"l","n":"Fab 24 Social Club","a":"406 E Gaines St","ns":"Overture Maps places, matched to this footprint. Not rechecked against the downtown directory.","nc":"medium"},{"h":5.7,"s":"l"},{"h":4.3,"s":"l"},{"h":4.0,"s":"l"},{"h":6.4,"s":"l"},{"h":6.8,"s":"l"},{"h":6.0,"s":"l"},{"h":5.4,"s":"l"},{"h":4.7,"s":"l"},{"h":6.6,"s":"l"},{"h":4.7,"s":"l"},{"h":5.0,"s":"l"},{"h":3.7,"s":"l"},{"h":7.8,"s":"l"},{"h":5.4,"s":"l"},{"h":4.5,"s":"l"},{"h":5.7,"s":"l"},{"h":4.5,"s":"l"},{"h":5.5,"s":"l"},{"h":5.7,"s":"l"},{"h":4.4,"s":"l"},{"h":8.7,"s":"l"},{"h":6.9,"s":"l"},{"h":5.1,"s":"l"},{"h":6.9,"s":"l"},{"h":5.9,"s":"l"},{"h":6.2,"s":"l"},{"h":4.0,"s":"l"},{"h":5.5,"s":"l"},{"h":4.9,"s":"l"},{"h":4.8,"s":"l"},{"h":6.2,"s":"l"},{"h":5.9,"s":"l"},{"h":5.9,"s":"l"},{"h":5.1,"s":"l"},{"h":4.5,"s":"l"},{"h":3.5,"s":"e"},{"h":5.2,"s":"l"},{"h":3.8,"s":"l"},{"h":4.5,"s":"l"},{"h":5.1,"s":"l"},{"h":5.5,"s":"l"},{"h":6.1,"s":"l"},{"h":4.1,"s":"l"},{"h":5.3,"s":"l"},{"h":5.7,"s":"l"},{"h":3.5,"s":"e"},{"h":4.9,"s":"l"},{"h":5.1,"s":"l"},{"h":5.8,"s":"l"},{"h":4.6,"s":"l"},{"h":9.1,"s":"l","r":"gable","ridge":"long","eave":6.0,"n":"Zion Hope Church of God In Christ","a":"408 Alabama St","ns":"Overture Maps places, matched to this footprint. Not rechecked against the downtown directory.","nc":"medium"},{"h":4.8,"s":"l"},{"h":4.8,"s":"l"},{"h":4.5,"s":"l"},{"h":4.7,"s":"l"},{"h":6.0,"s":"l"},{"h":3.4,"s":"l"},{"h":6.0,"s":"l"},{"h":6.4,"s":"l"},{"h":4.1,"s":"l"},{"h":4.4,"s":"l"},{"h":5.1,"s":"l"},{"h":5.2,"s":"l"},{"h":4.3,"s":"l"},{"h":4.4,"s":"l"},{"h":4.2,"s":"l"},{"h":5.6,"s":"l"},{"h":10.1,"s":"l"},{"h":5.0,"s":"l"},{"h":7.0,"s":"l"},{"h":13.5,"s":"l","r":"gable","ridge":"long","eave":6.1},{"h":6.0,"s":"l","n":"Texaco with Techron","a":"601 E Jackson St","ns":"Overture Maps places, matched to this footprint. Not rechecked against the downtown directory.","nc":"medium"},{"h":4.9,"s":"l","n":"Dairy Queen Grill & Chill","a":"701 E Jackson St","ns":"Overture Maps places, matched to this footprint. Not rechecked against the downtown directory.","nc":"medium"},{"h":6.4,"s":"l"},{"h":6.2,"s":"l"},{"h":5.4,"s":"l"},{"h":4.9,"s":"l"},{"h":5.0,"s":"l"},{"h":3.7,"s":"l"},{"h":4.4,"s":"l"},{"h":6.7,"s":"l"},{"h":5.4,"s":"l","a":"511 N Jefferson St","t":["East Dublin Auto Sales","Coot N Shirley’s Place","Dublin Auto Sales"],"ns":"Overture Maps places located inside this footprint. Not rechecked against the downtown directory.","nc":"medium"},{"h":3.5,"s":"l"},{"h":4.5,"s":"l"},{"h":4.5,"s":"l"},{"h":8.1,"s":"l"},{"h":5.6,"s":"l"},{"h":4.6,"s":"l"},{"h":7.6,"s":"l"},{"h":5.5,"s":"l"},{"h":8.3,"s":"l","n":"First Church of the Nazarene","a":"312 Telfair St","ns":"Overture Maps places, matched to this footprint. Not rechecked against the downtown directory.","nc":"medium"},{"h":5.4,"s":"l"},{"h":6.7,"s":"l"},{"h":7.1,"s":"l"},{"h":5.7,"s":"l"},{"h":10.4,"s":"l"},{"h":3.9,"s":"l","n":"JOY Health Clinics","a":"410 Academy Ave","ns":"Overture Maps places, matched to this footprint. Not rechecked against the downtown directory.","nc":"medium"},{"h":4.0,"s":"l"},{"h":8.8,"s":"l","n":"Southern MonoGrahams","a":"110 S Church St","ns":"Downtown Dublin directory (retail): Southern MonoGrahams, 110 S Church St. The map previously used the Overture spelling Southern Monograms.","nc":"high"},{"h":9.8,"s":"l"},{"h":8.7,"s":"l","n":"Dublin Carnegie","ns":"OpenStreetMap and the Downtown Dublin directory venue page: Dublin Carnegie, 311 Academy Avenue.","nc":"high"},{"h":11.4,"s":"l","n":"Saint Pauls African Methodist Episcopal Church","ns":"OpenStreetMap building name.","nc":"high"},{"h":4.6,"s":"l"},{"h":5.2,"s":"l"},{"h":5.5,"s":"l","n":"Cashrow Tax Service","a":"409 Telfair St","ns":"Overture Maps places, matched to this footprint. Not rechecked against the downtown directory.","nc":"medium"},{"h":3.5,"s":"e"},{"h":7.1,"s":"l"},{"h":4.5,"s":"l"},{"h":5.0,"s":"l"},{"h":4.3,"s":"l"},{"h":6.3,"s":"l"},{"h":5.6,"s":"l"},{"h":4.9,"s":"l"},{"h":3.3,"s":"l"},{"h":6.1,"s":"l"},{"h":5.5,"s":"l"},{"h":5.8,"s":"l"},{"h":5.8,"s":"l"},{"h":5.3,"s":"l"},{"h":4.8,"s":"l"},{"h":3.5,"s":"e"},{"h":5.6,"s":"l"},{"h":5.2,"s":"l"},{"h":5.2,"s":"l"},{"h":8.4,"s":"l"},{"h":4.6,"s":"l"},{"h":8.3,"s":"l"},{"h":5.7,"s":"l"},{"h":7.0,"s":"l"},{"h":2.3,"s":"l"},{"h":9.5,"s":"l","r":"gable","ridge":"short","eave":7.5},{"h":8.2,"s":"l"},{"h":9.8,"s":"l","n":"Cochran Bros Co","a":"320 S Jefferson St","ns":"Overture Maps places, matched to this footprint. Not rechecked against the downtown directory.","nc":"medium"},{"h":5.8,"s":"l","top":8.9,"r":"stepped","parts":[[[9.9,-194.0],[11.0,-192.0],[20.0,-189.0],[29.0,-211.0],[19.0,-214.0]]]},{"h":4.8,"s":"l","n":"Hometown Supply","a":"203 S Jefferson St","ns":"Overture Maps places, matched to this footprint. Not rechecked against the downtown directory.","nc":"medium"},{"h":5.5,"s":"l","n":"Shane's Body Shop","a":"205 S Jefferson St","ns":"Overture Maps places, matched to this footprint. Not rechecked against the downtown directory.","nc":"medium"},{"h":8.0,"s":"l","n":"Dublin Police Department","a":"346 S Jefferson St","ns":"Overture Maps places, matched to this footprint. Not rechecked against the downtown directory.","nc":"medium"},{"h":5.0,"s":"l"},{"h":4.8,"s":"l"},{"h":7.2,"s":"l"},{"h":11.0,"s":"l"},{"h":7.5,"s":"l"},{"h":6.9,"s":"l"},{"h":5.9,"s":"l"},{"h":7.0,"s":"l"},{"h":4.4,"s":"l"},{"h":3.7,"s":"l"},{"h":2.5,"s":"g"},{"h":5.3,"s":"l"},{"h":8.4,"s":"l"},{"h":5.3,"s":"l"},{"h":6.5,"s":"e"},{"h":8.7,"s":"l"},{"h":6.1,"s":"l"},{"h":3.2,"s":"l"},{"h":6.6,"s":"l"},{"h":6.9,"s":"l"},{"h":5.3,"s":"l"},{"h":7.3,"s":"l"},{"h":5.7,"s":"l"},{"h":8.6,"s":"l"},{"h":4.9,"s":"l"},{"h":4.7,"s":"l"},{"h":3.5,"s":"e"},{"h":4.5,"s":"l"},{"h":7.9,"s":"l"},{"h":7.0,"s":"l"},{"h":5.6,"s":"l","a":"116 N Jefferson St","t":["Dough Bros"],"ns":"Google Maps: Dough Bros, 116 N Jefferson St. Visit Dublin Georgia also lists Dough Bros at 116 North Jefferson Street. Downtown Dublin directory lists Dough Bros at 113 N Jefferson St with the same phone number. Your Pie, previously listed here from Overture, is not in the current downtown directory.","nc":"high"},{"h":6.5,"s":"l","top":10.2,"r":"stepped","parts":[[[-232.1,-56.0],[-190.0,-39.0],[-181.0,-63.0],[-221.0,-78.0],[-228.1,-59.5]]],"a":"121 W Jackson St","t":["Dr. Donald Clark","Darley Law Firm - Dublin","A-List Salon and Spa","Eyesight Associates","Grand Real Estate","Jae Edwards State Farm"],"ns":"Downtown Dublin directory and Google Maps: Darley Law Firm, 121 W Jackson St #101. Downtown Dublin directory: Eyesight Associates, 117 W Jackson St; Jae Edwards State Farm, 121 W Jackson St. Overture places these inside this footprint.","nc":"high"}];
// Trees from USGS 3DEP lidar vegetation: canopy tops at least 7 m tall, within 750 m.
// Delta-encoded decimeters: x, y, height, crown radius.
const TREES = "VPeCrMcU3Q5T_1IaU3E1A8Y4M2kUx1whU3kMB1UbU3kAC1AmU3kPP3GaU3kUA2EfU3kHO3E5U30YJ4I5U3kL-1-cM2kT8CbU3kPfyaU3E1QP3WkU3E1QuIcU3kzV4EbU3kwI4M8A3kPK3GcU30wY1Q4M20AA2IaM2kDM5K8U3E1AE5McU3kzsCkA3E1TiIgU3kzI3GdU3kEO4CaU3Y1TI3IbM20A_1AiU3kLJ2ybU30Ai-cU30A3KcM2E1PN4G7U30AI3w9M20YF1AcM20IQ2YlU30ElE6M2kDU6y8U30IN6IaU3kDvOjU3kTZ2-aU3kL-1ycU3kDS2GdU3kwwaCaU3kHT8C7U3kMJ2E7U3k_Q2A8U30Y-3EfU30E6SdM20I9GeU3kYI2WmU3kM7ElU3kHK5-cU30YE4Q4U30IL2S5U3kPF3W6M20ElM5U3E1HG2S5U3kPP3I7U30M-1IdU30Qz1w6U3k_E3U5U30wU8Q5U3kPy4AdU3kAA2QgU30IV2ycU3kzV4McA30AU2QkA3Y1T8AkM20MQ1Y6M2kPS4KaM20EQ3M4U3Y1DqKgM20wT1M7U3kXL8G7U30IB7WlU30YvAdU3E1MG1GbU3Y1HKaO7U30QzbW7M2kL-6C6U30ED7Q9A3kDz9AaU3kwO6Q7U3kzD8S4U30Mcy7U30I_9AbU3kHy1SaU3kDX7-cU30My5UgU3kTsybU30IS1SiU3kDA6I9U3E1M-6A7U30QM2QcU3kzEaM7U30MP4QfU30IB2ShA3E1TM6M8U30E6M9U30AnQaA30A3EaM20QP8ycU3kzdybU3kHI1W8U30AM1UaA3kXP1W8U3kH-7Y6M20Ez4KaU30QA3UiU3kHD1G5U30Ad-bU3kIE3CbU3kIy1AeU3kPuAbM2E1LY2SeU30Q5QfA3kPx7E7U30AEaC6M2kPE1M9U3kXS7SaU30YG8CbU3kT8w8M2E1U_1EbM20I4EbU3kDKbY6A30EK6I6U3kzP7U9U30My5SeU3kEF6K6U3kLM3A7A30Ijw5A30ES2KbU3kHJdKaU30YZ1K5M20YZ6Y8M20Uy3C8A30I4waU3E1TI3O5U30AO5AgU3k_N1wbU30UW1-dU3kXB8W6U30AH1QhU3kDM5-8U3kQI4w7U30kw7U30YU6Y9A30YP1WaU3kDS7S6M20wK3-9U3kEK1G9U3E1LDa-aA30wz6-gU30U3SgU30EF6QdM2k_QcKbU30QAdYaU3kDKbG7U30Y-8EaU3kHZaMeU30IPaG9U3kLQbI6U30E-8S6U3kwZ3UaU30I9YcU30ItAeU3kXlYcU30AiUdA3kHT8-6U30wO6W9A3kzCb-dU3kMJ2Y6M20IC4whU30AC1yfU30YbO6U30IT3y6U3k_GcG6U3kQE1SaU30EK6AkU30M7KhA30AC1MbM20Ui-cU3kDG3GfU30IT3-dU3kIjwdU3kXF6S5U30YqC9U30wJ1ygU3kQH2-bU30MA4EeM2kDB3weU30MU4E6M2k_XbA7U3kQK8AeU30UH1-9A30AW1ScU3kXE9G9U30A3A9U3kzS3KcU30EA6IjU30wz1OcU30McweU30UX3YeU30IeMfU3k_Y3AcU30MC3GcU3E1LF9W6U30ES7yeU3kH_9CbM20wE1Q8U3kAX3E7U30YZ6AeA3kTFcCaM20I4KcU30QT1C7U3E1wR2U7U30MW3MdU30EV3GfU3kHHeA7U30ML1y6U30wJ6yiU30UnCiU30UJ5QdU3k_w2YdU30wF3UaU3k_U5IfU30YU1ygU30AR1E6U3kzCbOcM20wH2A7U30AG4ShU3kwpM5M2kQx7K9U3kHP5CdU30MO2Q4U30QkO7M2kHxeC6U30YF1Y8U30UsQeA30AnKaM20wA8EaU3kzD8YaM20UE5QiU30YA1y7U30AW6McU3E1zG4-aU3k_R9AfU3kQE1UcU30M7A5U30MU4KhU30MX5Y8U3kIjKaA3kTR6QhM20IB7QcU3k_M4SfU30YgG7A30EQ3-aM2k_z8C8U30UC1-hU3kUO5K7U3kHC4U8U3kXHaQ4U30UX3AfU30EK1U7M20Qz6ygU30Ax1KcU30E6CcU3kPy9-dU30UCbU4M20Q5Y5U30UsEbU3kXHaC9U30wO6AaA3kUD3S7U30wM2O8A3kzCgMbU30wM7U7M20UA2OcM20ItU8M20MrMaU30Ax1EcU3kQ5UbU30Uw4UbU3kzR1EcU3kTIdQaU30wV5Y7U3E1UM1U6M20EH5ybU3kTQ4IdA30Az5UcU3E1zL4CgU30IK5M5A3kHHeK4U30UZ7MdA30EK1yhU30AJ5CaU3kPCcO8U3kEU1w8U3kL_3U6U30wY1W7U30EZ6KeA3kMG1C8U30UdycU30EJ4CgU3kXT9W6U30AI3MfA30IC4MdU3kHZfM4U30IUaYdU3kH4ydA3kXI7S6U30Iz8-gU3kL_3GaU30UiyaU30M7w7U30wy9ycU30QuOeM2kzG4GcU30Yw3UbU30wz1CdM20wkQ5U3Y1XGdW7M20EU6ydM2kTB9U7U30wW2I9U30QP8UcU30wM2QbU3kXPbSaA30AR1E7U30QZ3SaA30YA1CeU30I9KbM20YL3IgU30EK1-aA3kXTeG7U30AF2K6U30YbEbU30Udw8U30YI2K7M20Q_2QbU30I-2KbM2E1XG3QdU3k_Q7-7U30QZ8SfU30QH2WbU30Iw2S6U30M7Y6U3kDR5SaM20YX7I7U3kTYaK7U30MhQ4U30Iw7MgU30Mw1A6M2kEvU6A3kzH6SbU3kXM5E8U3kUN8WbU30wx2W4U30QpW8M20wC2YaA3kDHfA7U30AI3I8U30EL3yeU30AR1OfA3kYP1M9A30AsW4M20YU1w5A30MQ1W5U3kTXdW6U30EJ4y7U30IK5WbU30wK3Q5M20kQ5M2kLyaE8U3kzw4-4U30ED7WdU30IT3WdU3kHBcC9U30ETeWbA30EU1y7U3kTIiY6U30EZbQgU30Uy3-9A3kM-1C9U3k_T8C7U30AW1YdU30Qz6E5M2kz-eI7U30wSeW4M2kwJ1yeU3kTAcw8U30UJaKcU30AnW6M20M7AcU3kTC6-aA3kYD2Q8U30QpW6U30QfOaA3kAiS8M20QU3C8A3kP-aU7U30IH4OdU30QC7wbU3kDDhQbU30I_4Q5A30IR9Q6U3kIG2S7A3kTZcO7U30QV5GaM20AB4IcU30AR1ycA30YU1Y7M2kzLew5U30MN5YcU30UD8UaU3k_Zf-5U30IO8-bU30Yx5-aU3kXz9K7U30UTaY4U3k_Sb-4U30UK7w6U30wY1I5A3kXxaQ7U30AdS7U30IJ8OdU30AQ4O7A3kXU6YaU3k_A5-6U30AE5QaU3kUF2OeU30YI2E7M20A8-9A3kXO9K7U30EC5K7U3kEL3I8M20Uy3SbM2k_PkC8U3kQT1I6U30AS3W7U3kEN2-6U30wy4WaU30QJ1YaU30IW4GbU3k_H9O7U30Yy7CbA30wY1MaU30UnybU3kD_5KbU30AdGbU30UY5WcU3k_G7UgU3kTMbG8U30QR7C6A30UL9A8U30QfwbU3kDEey5U30MH3E8U30IF5MaM20AH1G9M20IW4IbU30IoKbA3kDL3IbU30Y-3yaU30EgMbU3kTJkQ4U30MYcCbU30EG3EbU30AQ4KfU3E1HO3y6U30ElQ6A3E1TKhU8U30QXeK5U30IT3S8U3k_KfK6U30YlW9U30wI9W9U3kYX2WbU3kHReY4U30wE1McU30ES7AfU30YN7w6U3kX-8O7U30Ay3AdU30wZ3IcU3kPF8C9U3kXU6A6U30wX4U5U30YK1S6U30AG9K8U3E1DH5Y4A30wW2GeU30ML6McU3E1XQdS7U30ED2O7U30AI3ycU3kIQ7C8M2kDM5Y5M20IS1M9A3kD_fG9U30EL8-6U30EK1SbM20IF5C5U3kPT1Y6U30QkI8U3kLY2IbM2kwaUbU30Y6KbU3k_Q2E7U30Ax1W9U30ED2CbU30UF2MaM2kTTaU6M20YS7UbU30AI3W7U30MrybU3kzYfK9U30wY1GbU30YV3A6U30YlC6U30M7W7U30Aw4y6U30AnybM20AJ5GaU3kzCgW6U30MZew8A3E1_GcC6U30QA3G6A30UV4wdU30UH1ybU30YG3MaM2kXzeEaU30MO2y9U30IQ7-bU30YS2GbU3kHUaW7U30Yx5A7A30MrUcU30ECaQdU3kHVhMdU30I_ew6M20ED2S4U3kzF7MeU3kUx1w6M20MS5UbU3k_F5U5U30EgyeM2kDR5U5U30AI3IcU3kXO9QdU30IA5Y5U30QC2Y8U30Iw2-cU3kDbAbA30Qw5wfU30YV3UcA3kHX6S7U30wL5A5A3kHVcA7U30EV8wdU30YA1MbU3kDB3w7U30QO1IfU30UI3wcU3kzUhw6A30QZ3S4M2kDgyaM20UK2K7U30I9U5M20AG9y7U3kUy3I4A30IS1A7M2kTMgSaM20EO9w8A30IV2KbU30QfEdM20wT1U7U30YvU8U3kTNdA7U30wP3UfU3kHG2M4U3kAV4wbA30UD3OeU3kTMbKdU30IwhU5U3E1zIiweU30EFbKaM20Uy3WdU3kXPgSaU30I_jE9U3k_SgC8U3kEWaW6U30QV5C9U3kLThQdM20AU2G5U30MhC6U30YWf-5U3E1TS8O9U30E-3G6M2kHDbO6U30wz6AcU30Ay3GbU30wA3CbA3kLA9w6U30MS5S5M20wP3EaU30YD2I9U30EZ1G7U3kLSaA7A30QX4wcU3kPzgy5M20w_hG7U30AZ2w6U3kDPlE6U30QD4M6U30UR1Q6A30QI4O7M20wC2EbU3kYP1WbU30wJ1wbU30McGbU30YD2OcU3E1LI5QcU30wuwbU3kzJaCaU30A8MbU30EHaEaA30QJ1Y9A3kzz5K7A30YA6I8A30IQ2G6U3kDBdE7U3E1QO6GbU30wG5MfU3kHT3ybU3kY6wcA30I9O6M20MB1WdU3kPMc-7A30AH1E9U30QuO6M20YN2W5U30AC1S8U30IX6E9U30I4I9U3kUK2wbU3kzw9-4A30McW9U30MM3S8A30Ew8y6U3kHY8MeU30UH1AbU30QpE6M2kEP1-dU30Iw2SbU3kDB8A7U30Y-8W9U3kXFgAaU30wEbYcU3kLrMaU3kP_7Y9U30Ez9O9A30I9w8U30QI4w8M2kP-fO7U30Ez9Y9U3kzZcAaU3kD6M9M20MBbw7U30w_7Q7M2kLJ2SaA30Ax6C6U3kXJeA6U30Qz1Q4U30QZ8W6U3kXy2waU3kDA1WcU30Anw5M20ID6G5U3kzUhKcU30It-6U3kDM5SaU30EbOaU30YM5S6U30QP3O5U3kLT2O4U30U-4GdU3kPI9A5U30MOhA9M20YbA7U30wK3QaU30Y6W8A3kXG8MeU30YF1YaU30AZ2O9U30An-cU30YF1A7U3kXX7CcU3kAEaOeU3kLC8E7M20IB7C5U3kXGiY8U30AOayeU3kLBbwaU30AnE8A30wkG7U30QAiMaU3kDw8CeU30YgK9U3E1DX2I4U3kww5K8U3kTAhEdU30Uz5Q6U30EQdS9U30A8OaM2kLIkQ9A30McY9U30YqWbM20EMaE7U30AC6G5U30wS4Y4U3kLM3M5A30AC1ybU3kAX3-dU3kHYiQ5U30QNey9U3kPU3UbM2E1z-9O5U30QU3W4U30Ez9W8U3kUZ2G5U3kLJhW7U30MZ4S4U30wSeUdU3kXDcK7U30MC3W7U30QpwcU30Mw1G6U3kz_gM8U30QP8QaU3kIIbW7U3kzX3KbA30EN2-cU3Y1_QcK7U30MzcKaU30EW5McU30wpwfU3E1Pyew5U30UA2OcU30Y6UaM20wP8G6U3E1XRkUcU30IVhydU30Qz6AfU3kDJoQ6M20MW3Q4U30MJcw8U30UdY5U30IeM6U30waC6M2kLL6A7U30EWaU7U30I4E5U3kMz2QdU3kLHiK7U30AY5A7U3kHx4U4A3k_L7-6U30wuA7U3kwYgAcU3kYA1AaA3kLRiIbU30MHnQeU3kzZhI7U30YA6EbU3E1MS5K8A3kYqMfU3kHG2I5U30II1M8U30AH1YaM20MhQ6U30Iy1C5U30Iz3EeM2kHVhI7A3kAL4Q6U3kIJ8QdU3kTGjE7U30wT1I5U30ATaCaA30YX7G5U3kzA2O8A30EgweA3kPWhEbU30IW9G7U3E1YJeIdU3E1LPeM7U30IxeSgU3kTFcW6M20Uw4w5U30wH2-eM20Qz1S5U3E1zsAeA30UB4U6U3kXScy7U30YJeygM2kXw3K6U3kXJ9A7U3kHK5S5U3E1YT9MaM20wY1GhU30A8WeM20w-5KgU3kzyiC8U3kTx6y6U30QkG7U30EMfEbU3kEP1UfU30ID1Y5U30ML1C5U3kHXbG5U3kXz9wcU30AHgK8U3kDT9-7U30wJbyeU30EgGhU3kzC6y7U3kDz9W8U30wx2w6U30AweY4M2kLVgUbU30IQ7y5U30YMaU6U30UB4WcU3kHK5-4U30YX2O4U30IE3EhU3kLUoK7U3kYGiSbU3k_E3E5U30Ay3UaM2kAV4K5U3E1L-gy8U30IZaO5U3kQC7IcM2kXOo-6A30UMgO9U3kTR1-5U3E1UX3-aU3kDDcy8A30UT5y7U3kAN8C6U30Uw4CeU3kTxgC7U30UYfAfU3k_ApGbM2kQE1E9U30ULoGcU3kHL2-cU3E1XXmM9A30UiAaU30AiM6U30Y-dw7U3kLS5C6U30Ew3y7U30AV9Q4U3kXImAeU3k_4GeU30EP1M6U3kAN3w5U30MR3Q7U30Ew8G9M20EL8YbA3kLC8WdU30IL7SiU3kLY7AdU30IC4Q6U3kDVdC9U30EGdY4U3kzOaI6U30QFdAbU3kXNcG5U30IY3A6U3kXTeUcA30MW8E8U3kXG8IbA3kYA1G8U30Yy7w8U30UH6Y6U30AEaSbM2kLDpEdU30A8wcU30wRhU9U30YN7K8M2kHWoy5U30AR6Y8U3kA8K5U30A8M5U30wS9wcU30YR5SaA3kDO4E7A30M-6G5M2kzTpWcU30UF2y7U30MF9U6U30EO4E5U30EB8w5U3kTXnY5M2kEL8w5U30QRcA5U30MM3YgU3kPNjK4U30wI4M5U3kDV8GbU3kEy7C8U30Uw9wdU30Q_2G6U30IeA7U3kHPkAcM20UB9M4U30MF4U6U30MBbycU3kzR6y5M20Mz7-gU3kHQmU6U30ww5W8U30UI8-6U3kAR1QaU3E1TD3A7U30QD4ObU3kD6IdU3kHziYaM20AdAbU30Qyj-4U30Qw5McU3kMw1EaM2k_PpQaM2E1MTmEbU30QH2AbA3E1zB4K5U3kDEjY4U30YP1C5U30Yz4y9U30MC3K6U3kQYbC8M20UZ2wbU3kHNgw8U30IybU5U3kHJ3A6U3kHTdC7U3kwDjQfU30I4WdU3kXxfw8U30wP3M6U3kHKaMcU30MGbA8A30UBeE9U3E1_VmS6U30Q-fC5U30QV5Q8U3E1TwoY4U3kMwlK5M2k_Vcy5U30EQ3A6U30wC7Y4U30YR5ydU3kzFmy7U30wkO5U30IW9I5U30Qx7SdU3kTF7A8U30UO5-4U30EI7waU3E1LOhK4U30UF7G6U30QX9O8A3kLxiM6U30IL2C7U3kAGeA6U30QfE7A3kzWlA7U30Exaw8U30AX8WgU3kPaEeA3E1PLfY7M20Yy2Y4U30YC5K5U3kPA8K4U30UnE8U30ULeydU3kwpK5A30IJ3U8U3kXTo-bU30MLlKdU3kT_lI6U30IO8-5U30Uz5w8U30UO5E8U30IN6YbU3kz-oM4U30U_bC6U30IS6w6U3kII1wdU30AN3W6U30IX1YbU3kLZ9C5U3k_Lcw8U30YM5G8U30QHhAaU3kHPkw9U30wU8K5U3kzy3W9U3kIB2K5U30AHb-6U30E1-6U3kPIjA9U3kT_1Q7U30ML1U7U30U8G8U30A-4-7U30IKaEcU3kPVf-4A30wTgE9M2kTWgU7U30AU2Y7U30wP3S9U30EJeWbU3kXToE9U30wFdG5U30Mz2K5U30AC1K4U3E1Dz4C8U30IJ3I4U30YT9S6M2kz_lQ7U30MwgWbU30AI3S5U3kzEaI5U3kLF9-7U30Q-5A7A30wkQ9U30YlA9U30Q_cCbU3kz_gO7U30IJ8G5U30EY9OaU3kTZ7C6U30Uy3y9A30McOhU30MmW7U3kLHiQ8U30McO7U30AB9K8U30QRcCaA3kXJ4EhU3kQP3A5M2kXNhM7U30ML1A8U30wVfC5U3kDJoIcU30QO1O4U30AW1W8U30AYaC5U3kEE4K4A30EX2-8U3kHVmY9U30wAn-6M2kHD1GcU30wS4G9A3kHW4YbA3kzzkU5A30UL4U5U30YL8G5U3kUP2I5U3kzZ2-8U30AO5E7U3k_G2K5U3kXgG5U3E1_PfYcU30UG4G6U30EHfK8U30QpYcU30UiYgU30AiO6U3kTKmKbM20QCmWaU3E1TUcA6U30IH4W8U3kPFdyeU30IG2C6U30MY2G5U30YCkI8U3E1D_p-bU30AH1S5U3kUU2A6U3kMBbG5U3kHy1I5U30wR7ChU30YgM4A3kHDlK5U30UB4O4U30IybM5U30AE5SeU30wT1A6U3E1TGeE6U30UXdKdU30ES2M5U3kHM9O5U30EV3-aU3k_HjyfU30UZ7M6U30UXdQ4U3kPz6K5U30Az5ydA3kP-kIdA3kMSaQ7U30IKaYcA30MI5YaU3k_SqKcA30E_5A6U3kIW9I5U3kQx7weU3kTw9G8U3kMG6y9M20Mw1YdU30UdOcU3kTLe-4U30QI9y6U3E1LThMcM2kQI9U7U30Mw6I5U30YF1K5U3kXP1C8U3kYK6A9U30wA3QcA3kXCkA6U3kDB3YcU30MMnUdU30Iy1ybU3kXMpKaU30UYkOeU30IE3-cU30UdYbM2kHL2KdU30QB5SfU3k_Lc-7U30ID1K5U3E1QGaW8U3kHwhW4U30EGdYaU30wfw5M20UC1AcA3kXSm-dU3kPx2KhU30QJ1IdU30MSfY6U30YO4W5U30QI4MdU3kXEoKbU3kAJaA6U30Egy7M2kHFaEeU30YQdI5U30AJ5E6A30Qx2A6U3kHXgK4U30YF1-aU30IN1M7U30AT5A8U3kDVdAdU30A3CdU30Yy7A5U30wP8S4M20AYaydU3kDKlK4U30QZ8I5U30IM9CaU3kDG8A6U30MC3O8U30MG6IeU30wz1G7A3kzInQdU30EUbI5U30YJ9Q9A3kDRfO7U30U_gKcA3kzEpKaU30AS8I7U3kDX7-cU30EOjGaU30w5G8A30AD3O9M2kTB4U5U3kXzjMbM20IY3y6U3kwwaI4M20EX7SaM2kXPlIcU3kH9QdU30EN7-6U30MK4-6U30IHeA9M2kTGoI4U3kMTcE7U30UM6U5U30IG2GhU30w5GhU3kXXmIcU30EAlEbU30QY1KgM20I4IgA3kLA4S8U30McwdU30wS4CdU3kPJqQeU30Y_ay8U30UR1U6U30UD8M7U30IP5EdU3kMw1EcU3kPLpEbU3kPfMdU30ULeS4U30Uz5S9U30UY5A5U3kPy9w7U30EZ1K8U3kwL5EhU3kTzaS7U3kUT5Y7U30QC2IaU3kL7WaU30MF4S4U3kT-eM7A3k_QcEdU30UR1S9A30QH2-aU30QuA6U3kzy3OdU30MJ7S5U3kLU4-bU30UM1S9U30QQfKbU30wE1S7U3kQZ3OdU3kDycO6U30Qp-7U3kEP6M5U30QN4CdA3kD6MfU3kzDnA7U30YvU6M20QF8-7U3kDM5-4U30AyiCeA30U8-dM2kHWjKaU3kzM1y9U3kY-3C7U30wWhYhU3kTRlO8M20IH4I5U30EZ6M6U30U_6O7U3kPSjW5U30Qfw7U30M-6C6U30IK5w8U3kLJ2K6U30ECaU9U30MO2AiU30Yy2McU3kzDsOcA3kUdIiU30QZdS7U30YvQ4U30IJ8I7A30AR1AhU3kHEnKeU30MzmQeU30wT1WhU3E1_SlO9U30QYbI5U30QG5y6U30Yw3ybU3kXUg-5U3kDN2EcU30QR7E7U3kLT2Q7U30MS5E8U30IN6Y6A3k_SlGcM20wY1SbU30IjIcA3k_tyeU30YAbC6U30EC5K4U30AZ2C6U3kDRkygU30E_fW6U3kHVcw9U30YPlydA30ED2w6U3k_ZpS9M20QF8S7U30EQ3y7U30MF9A8U3kHy1E7U30IN1McU30EgI9M2kTOa-8U3E1LMdyfU30Iw2GbA30EU1U9U30EPlA9M2kTVoy9A30wT1ybA30QQaQ7U30IU5W6U3kzWg-8A30MM3SdU3kLJ2SdU30INbK5U30UU7IcU30YgQbU30AsybA30waGbU30A3I9M20IQ2U6U3kDZlMdU30MAeS4U30MB1I4U3kTFhCdA30YA6y5U30QE1W7U30Ux6O5U30MM8IdU30YG3K5U3kTF7Q4U3kDViGcU30UJfA6U3kAz5UbU30AY5M7U3kLUo-9U3kTx1-dU3kLV1YdA30AMlWbU30IoW6M20A_1-eU3E1_-mIcU30EK1IaM20ML1SbU30MRiY9U3kDLnW4M20Uy3GdU30EEjwbM20ME2SdU30QkMeA3k_EnAcU30wA8G7U30wz6E7U30wL5U7U30US3YeU30Iz3QaU3E1DYoA9U30YqEbM20IS1-4U30IR9M8U30AV4EaU30EY4AfU3kXQnycM20ADiw6U30QS4wdA3kXZlObU30MPjObM20wkAbA30Y6W9U30EqK6U30YP1weU3kLIpQhU30EZ1KcM20QB5Y6U30Ex5I7U30IQcMcA3E1DHkycU30AJ5E7U30IEdAaU3kDwdQ5U3kzOaQbU30wyjA5U30UI3yeU3k_GmAbA30EqYeU30wE1IbU30w5UbM20QMhI5U30UD3SbU30YM5w9U3kHYs-7M20IR4GdU3kPuCdU30I-cy5U3kLKe-9M20MK4G5U30QUdCdU30IN1C5A30IjOdU3k_ylSaA30QWcA7U30UM6OaU30IQ2OaA30EP1QaU30QY1C7U3kD_pIgU30AR1WcA30YKgC6U30Ix9S7U3kTCqyaU30YS2CdU30Mw6C7A30EU1Q7U30E-3E8U30UE5E5U3kHPfKbU30EPbMaU30MT7EbM20I9MeA30I-2I7U3kTMqIaU30EV3M5M20AGjKaU3kTU7S9U30YV8MgU3kHZpCbU30UK2weU30EY4W8U30wAdGaU30Q5SaU3E1DqW8M20Iz8K9U3kHQrK5U30UBoI9U30QpMfU3kL_nUbU30II1wdU30ABjMaU3kTHlQ4U30QuKbU30IH4SbU30MzhWbU3k_HeK5U30YzeMbU3kLVlCaU30w5w8U30MO2AaU30US3-8U30UxgW6U30w5M4A3kz_bS7U30I4M7U30EB8S9U30AZ2QbU3k_ziCaU30wWhwaU30EU1W4U3kDEjAaU30UP2G9U30YV3w7U30ML1W7U30AzaSbA3kDRkSaU30I4-8M20wH2I9M20IZ5O5U30YM5G8U30YS2I7U30EU1CbU3kz-jK8M20Y6-7M20UA2OdU30UA2SaU30IT3-5U3kwAd-6U3E1XJew8A30YEjM9U3kXRa-7M20QU3y8U3kUM1-9M20MG1GcU3kX_kOgU30YP1G9U30IX1y9M20wGkShU3kLPeA7U3kHR9-eU30UEkAbA30IJ3YbU30IJ3IaU3kDCfC6U30w_2-7U30w-aM7U3k_NqOcM20IBm-bM20Iw2CcU3kXw3AaM20Ey2YcU3kzOkKcU30YS2-4U30wX4G5U30UH6AdU30I4AdU30wV5wdU30M7YaU30AS3C7M2kHNqIfU30UdE5M20MG1WbU30Y_fU5U30IL2E8U3kwuKbA3kDUl-dU30Iw2KeA30Q_mYaM2k_GmMbU30ITdO7U3kHQcQ6U30QNjEcM2kXBi-aM20MDfMbU30AsM9U30YB3QbU30wfUbU3kzGoEeM20QI4UcA3kURgWbU30wO1KdU3kHSlSfU30AWbY9U30Uw9-aU3kzIiC5U30Y-dW5U3k_JdMaU30A8weU30ENcAbA30Ew3SaM20MZ4M5A30AF2EcU3kPL5OcU30QT1CcU3kL_nGaM20wTgY7U30wuIbU3kzYfUfU30II6K8U30YNcQbU30Ex5KfU3kDOoSjU30QpweA3kIL2U5U30YDmWbU3E1XLnG6U30ANdW7U30Mz7-bU30Qfy8U3kQY1MdU3kLDk-dU3kPZ3CfM20YKbw8U30ExaUdA30QK3U9A3k_NqQeU30Ay3E6U30wSjW9A3kDBdW6U30AG9w7U30wJ1YbU30IQ2MdU3kDXhOdU30MEmyaU3kPF8G6A30MS5E9U3kTInQcA30QaUfU30MCiM9U30YI2GdU30QI4MaU3kTCgW5U30APcMeU3kXSmweM20MJ2-5M20IOdA8U3kMK9weU3kDAqOdU30YqyfM2E1EK1yeU30wElWcM20YbIcU3kLKeI6U3kXF6-bM20IOdG8U30wy4MaM20M_3K6U3kDSmUeA30Yw3OaU30YVdS9U30YqK8U30MW8-5U3kXB3UbU30AH1-aU3kLzrC9A30wO1ObU30wG5W4U30A_6A7U30APcCeU3kTUmWcU30AdWdU30UW1-aU30UJ5E7U30Qzb-aU30YF1KcU30IV2YdA3kDwnWcA30wO1WdU30EZby8U3kEP1w6U30ES2KdU30wJ1yaU30wE6K5M2kTQjK4M20EA1w5U30UR6Y7U3kTVeUfU30MPoEbA3kzWqQaU30QUdK7M20ID6G9U3kQV5K8M20MmYdU3kP_mEdU30UOpKcU3kPVkO5U30ItO5U30wwaQaU30UB4AfU3kLMnCaA30wI4UbU30wWcQ7U30A8UaU30Mx3y9U30wpAdU3kDMk-cU30wO1GfM20Iw2UbU30UiEdU30Ez9M6M2kMB6w8M2kzMgCcM20MrG9U30QY6E8U30URgKaM20As-6A3kHxeA5U30UM1W6U30wT6WdU3kzG9G7U30IC9ycM2kXSmI7M20IT8y6U30AsO4U30EN2W7U30MBbGeM20Qx2M6M20UH1EfU3kTK2Q8U3kLWn-dU30UC1MeU30AYpCaM20QpAdU3k_L2UbA3kzLoCeU30ME2SeU30IBhKbU30IH4U8U3kHE8I7U30wE1y6M20ME2w6U3k_BhYbU3kPR2WdU30IV2-bU30U_1-5U30EW5E7U30AD8AcU30EG8UdU3k_NgE7U30Ew8y8A30UG4-fU3kDGn-9U30YZ1EgU3kYV3OaU3kzA2wcU30wTbE7U3kzXdSeA30AXdE7U30QC2O4M2kPBfKeU30IDbK6U30wTbW6A30EbGdU3kDLiy5U30UX3W6A30ISgEgU3kLZ4QbU3kT-4CcU30UL9G9M20Iow7U3kTzaWcU30U3ScU30IeGbU30YN7E7U3kDGnIeA30IX1-5U30YV8U4A30Y_5U9U30MS5S9U3kPKnYiU30wZ3KdU30IDbI7U30ItObM2E1Xz4O6A30ME7EcU30U_1UbU30UiGaU3kPKnGbU30ICeK7U30YLdygU3kTR6ycU30I_4y6A3kDGnUeU30MSfwbU30UZ2M7U30Q5Y7U30MY2AcU30MhE5A3kPV5OdU30w5IdU30MW3w5U30Mw1K5M20UG4yfU3kHVmWcM20QTbyaM20MmYcU3kUnOaU30QkI9U30Q_2O6U30UI3I6U30QE1I7M2k_UfU5U3kPVaM5U30YDhM9U30M-1S7U30EqCbU30U3Y7M20MS5GcU30EgA6U3kLF9GbU3kHziQbU30wH2WbM20wPiMaA3kXE9U4U3kHx9MbM20QaYiU30AHbUbU30wA3U6U30AQ4M8U3k_FkQbU30AdKbM20M-lWaU30EU1UcU3k_L7-8M20IW4G5M2kHM4w8A3kLzhQ9M20IT8M6U30Ex5A5U30QX9UdU30Uy3whU3kPCmUaM20AZcCcU30AiYeU30Az5weU30EbyeU3kzS3QbU30IR4wdU30MJ2AhU3kPCrO4U30E-iy5M20wY1E9A30MV6M4U3kXRp-cA30ULoyaA3kzwjU7U30wT1O6U30QZ8w9U30MP4MhU3kHVhUaU3kXE4Y7A30UUhCfU3kMQ1GbA30YgQcU30AiYbU30YU1-fM20YQ3IaU30AdAfU3kX_pycU30UdCbU30MJhE8U3kzPhGbU30Axgy8A30AdWbU30Uz5MhU3k_eS5M20MB1YcA3kzx6UaM20IC4YaU30QJ1w8A30A3w8A3kHOnG7A30YC5KcU30EShGiU30AH1UbM20Mx3AfU3kPCmAcU30EXhGiU30IS1ydU30wO1CeU3kPBfS6U30Ux6Y5U30IG7EdU3kPOlW9M20ISgA5U30YK6McA3kPuW7U3kXF6UdU30QX4IaU3kQfWcU3kDEo-9U30EN2OdU30ES2-aA30IX1A6U30EJ4Q5U30UB9U9U3k_IlOcU30EN2C8M20IDgKcU30YQ3McU3kTEkAcU30YycW6U30wI4AbA30UR1I4U30wJ1A9U30UF2EdU30UK2U6U3kzLeK7U30MDaIaU30IS6ycU3kDz4GbM20U3EcM2kLUoAaM20EG3WfU30IKfObU30EgSbM20AW6S8U3kDWpWbU30EShC7U3kDPgW9A3E1QH7Q5U30QGaY9U3kXHfKgU30YB8C7U30AU7IbU30Q_2-fU3kPwkSeU30MM8-4U30EB8YbU30MC3EgU30IoA6U30AF2S6U3kHCoW9U30Ax1KcA30MHnA6A3kPCcI6U30UB4-6U30YA1Q9M20MO2KaA3kLZjUaU30YwnQdU3kLWnQaU30UC1I7A30wUdM9U30ME2U6U30QT1KbU3kTHgyhU30IGcM9U30EKbA6U3kHAfE7U30Q_7YbU3kXNhAdU30w5KdA30YT4Q6U30EOeEcU3kPZiKeU3k_X1UbU30MCdC5U30I_4W7M20ED2YbU3E1PW2A9U30IH4waU30YA1GdA30wz1ObU30MH3O6U3kHEsKcU30AdYaU30UK2IfM20UdAfU30YHkEeU30QO1W9U30YX2O6M2kDWpCaM20ID6Y5U30IS1W5U30MVgy6U3kPXjS7U30YD7K5U30Yz9WdA3kUW1E9A30EN2w7A3kLUoUeM20MK9y7U3kPy9WdU30U3UdU30wQaI7U30AF2KdU30MK4ybU30QJ1U5U3kDDmSaU30EP1YeU30ML1IfU30wK8M7U30YJ9M9M2kDK1UcU3kz_gMdU30UY5M4M20E_aWcU3kTAhEeU30EKl-4M20AM1E9U3kHW4Q7U30MR3AfU30UR1G6U30IN1O7U3kXyrybU30UHbU7U30UD3K5U30UV9UbU30MO2O7U3kz_qybU30IWjU5U30YS2yaU3kMB1KbM2kPCmYdU30IeWdM20Ez4C6U30E-dw7A30YU6M7U3kPHrCcM20wK3MdU30wAdM9M20AM1ybU30YgSbU3kXBiGbU30IG2AeU30wA3y6U30Qzgw7U30EbSdU30EP1UbU30wR2K9U30QkS7U30YK1y9M2k_YsWdU30UH1waU30AK2SbM20Mx8K4M20UOaUdU30UP2WbU3E1POl-bA30YgW9U30Az5Q5U30IKaU7U30MU4YcU3kzAmAeU30Mw1McU30UUcA5U30AxbW7A3kzVeE8U30MT2I7U30Ay3G7U30U-4UbU30M7yaU30IoI4A30MC3-7U3kDHaS9M20wD4Q9U30IF5E7U30Q5G7U3kzD3yaU30IV2G7U3E1PyoQdU30MG1IbU30ItI6M20ENhYaU30MrCeU30ES2M4U3k_Woy9U30wM2CaA30M_3G7U30UE5S7M20I_4WbM20YI7EbU3kzQowcA30UHbI6U3kINbUbU30IN1-aA3k_OnMbU30QYgW7U30UY5A6A30wN4UcU3kXW5WdA30w_2M4U30McY6U3kDToQaM20MhOaU30IFfWbU30waCdU30INbCbU3k_whE7U30ElO7U30wz6Y9U30YK1waU3kDL3IaU30Mw1CfU3kXYeAiU30UM1y7U30U8C7U30wy4S8U30Uzk-8A3E1LxsO6A30IBcQ4U30wU8SaU3kLzcO5U30Q_cCeU30QA3Y6U3kzEaE6U30UV4waU30QU8K9U3kzKrMaU30UQ9O6U30YK1E7U30UV4-bU30QT1M9U3kMM3CfA3kHVhS7U30ET4E5U30UKcEcU30QpMgU30AC1E8M20Y6ObU30IH4-aU3kHLrA7M20QJlAeM2kH_jYhU30AX3Q5U30QLaW7U30ElMeU30UU7M7U30wR2ybU3kPw5GfU30IX1S4U30AdK7U3kDImwiU30MT2w6U30INbW5M20AR1Q4A30YgE7U3kzSiO8U30QQaA8U30UA7K6M20wZ3IdU30Qz6UaU3kXG3G7U3kMW3OaA3kTYpMhU30QO1U9U30UzfObU30Y-3AbU3kDDmAbU30wA8w5U30UOaA9M20UsM8U30AM1-bM20wI4YcU3kXL8y7U30YK6w7U30wF3G8M2E1XDrEaU30EZgM9U30w_2y9U3k_L2W6U30YK6O6A3kXJew6U30ARbWcU30QS4SeU3kLRnOfM20IO3I7U3kXU1O8U30YGdU6U30UTaEcU3kPwkW8U30QZ8M9U30Elw7U30YG3ScU30AU2y7U3kXXmE9A30Aw9A8U30MK9MbU30YX2wdU3kHJdG5U30wVaYbU30QV5KaM20EU1-aU30w5Y8A3kPzqAaA30AEkGbU3kTWlI4U30A8I5A30I-rMcU3kzW6UcU30QM2A7U3kX_kW4U30A_gEbM20QV5UaU3kzEpS6U30Ix9E7U30EQ8E7U30QA3EcU30AF2QdU30wz1O4U30wkK9U30A8GbU30wE1-9M2k_Pp-dU30IT3K8U30YymO6M2kTJpKaU30wVfY6A30AQ4KbU3kAM1AdM2k_znS5A3kMBgEaU30Yl-6U30Yvy7U30MR8MaM20wkE8A3kzVoG7A30EUlW6U30QF3M8U3kLyfM6U30ECaIcU30IO3A7M2kPU8OaU30A_1EcM2kH-hEaU30QGfW7U30MR3OcU3kHt-cU3kHEiCaU30MH3S4U30YlI7U30IVhI7M2kzM6G7U3kXRfOaA30YG8G8U30AydE9A30ElI7U3kDW5Q5U30Yq-6U30EG3CbU30UI3yeU30QF3UbU3kPH7w9U3kLhMfU3kzJkw6U30QK8C8U30IGcw8A3kAw4AfA30EK1weU3kXBnE5U30UHgw7U30QpEfU3kAC1WaU30EQ3CdM20MC3EbA30U8GbM2kLw6waU30MF4EeU3kXlydA30waKeU3kTLow6U30MQbU8M20EX2E7U30wG5w7M2kwfE8U30IQ2CgU30Ie-6U3kXK6E7A30As-aM2kHJ3C7U3kDI7-7U30wU3I7U3kEX7EeU3E1LJcS9U30MKew7M20UsQaU30UK2E8U3k_W9G7U30YS2Q7U30MD5AbU3kXIm-aU30EEjycU3kXZgU5U30EKb-7U30UiE7U30wM2E7U30wF8AeU3kTCqW4M20wT6K6U30wL5U7U30wT1M5U30wP8QaU30MP4Q6U3kz_6OcM2kH_4O6U30wU3OfA30Yz9QdU3kXwdG6A30YV8IcU30AsAdM20McY7U3k_PkG7U30wChM7U3E1TC6K4A30YS7MbU30wuScA3kHOnI5U30IR4w7U30EbQ6M20YE9C7U30QG5WbA30ME2yaA3kHwhW7M20IygG7U3kHWeK4A30E-8M5U30QK3GgU30MZ4OcU3k_xjU4U30wwkMeU30YF1EeU3kzSdU4U30w-5-aU30Ax1E6M20MV1E7U30QY1KbU30I9MbU3E1HNlO5U30EM5W6U30AUc-bU3kzLeC8U30Q-fS7U3kYR5y7U3E1TN3-9M20wayhU3kTV4IdU30AR1Q7U3k_Pfw9U30wyeQcM2kDVdS7A3kkS7U30IO8S7U30QM7-bA30wD4MdU3kz-jO6U30YBdEdU30EP1K7U3kL-gy6U30IUfQeU30QO6EcU3kTCqKhU30MSkw7A3E1DU6K8U30AS8IcU30way9M20wE1yfM20MQ1GcA3kLSkQ8U3kYL8K4U30ERaMfM20ElIdA30YU1K6U3kH_4AdU30A8WcM20UP2EhU30YX2CbU3kPJlw6U30US8K5U3kQQ5w7U30Qx2ScU3k_zdC5U30MPeQeU3k_LmC9U30EG3A7U30A-jMhU30wT1GcU3kPN4YdU3kzR1G7U3kLYhG5U30Q-fw8U30AU7E6M20Y6AdU3kTKmC5U30w-fAdU30McQ7U30wI4yhU3kXBiK7U30Ywi-gU3kPIoAdM20Q5wfU30AClIgU30II1AeU30U8K6M20U3G5M20A_1MhU3kDZlG7U30IOiwcU30Qz6W4U3kHMeM7U30YP6M7M20QE1EgU30IH4OaU3kDToQfU30UK2U5U30Mz2Y9U30YNcUbU3k_A5C6U30QX4C7A30wD9O8U3kLZoU4U30EAbU8U3kXBdIdA30QXjI7U30AS3YcU30MrOfM20MmYgA30wpYcU30AR1I5U3kTz5IcU30YU1OgU30UdGhU3kXE9E9U30UB9KhU3kTz5IgU3kXwiMbU30YV3M5A3kLZ4G7A30QNoIdA3kHJ3y9A3kDA6A5M20Qx2U7A30IS6A5M20YI2ydU3kPVpI7M20YTjS6U30YP1Y9U30EA1U8U3kPQky9U30wKdM5U30MZ9Y7M2kzDdY8U30YU6QfA30MH3wcU3kAnE9U30YF1QcM20EqW6U3kL7I6U3k_oyhU3kH_4WdU30I4AcM20YS2ObA3E1XShM6U3kEY4G5U30YT9YaM20EK1WaU30EG3Q4A30M-1OaU3kPFdy8U30wE6O7U30Qz1CiU3kPFiE7U30EG3A8U3kEYeGiU3kEN2AcA30wD4W9U3kHU5-aU30QuKdU3kHG2wgU30A3-fU30AM1O6U3kLDkI7U30wyoG7U3kzzpO6U30EbM5U30Iy1S4U3kwChQ8U30wx2I8A30MV1CeU30AB4K5M2k_I6QfA3E1DOjK6U30ASny7U3k_YdW4U30IoMcU3kQfY6A3kIS6K7U30Yq-7U30EE4G6U30wU3-7M2E1LSfU8U30MQ1A6M20MJ7I8U30UH1UdU30Ex5WbU3kzHqO6U30MJc-6U30MQ6YfU30MT2SbM2Y1XN2YgU30QS4Y7M20ID1O6U30Ux1wcU3kLw6CaU3kzQ4U4U30MV1C7U3kH9SdU30Ax1U7U3kzC1MdU30QA3Y9U3kPz1AgU30M7-gM20IV2weU30YZ1O8U3kA8U6A30YN2U7U3kTA7EgA30Qx2IcU3k_x9S7U3E1PN9I4U30EQ3C7U30AHgS4U3kXl-bU3k_B7y7U30Yz4WhU30YF6AdU3kzW6-fU30wx7-eU3kzTfQ8U3kXM5Q9U30EB8y8U3E1UY5IfU30QF3QeU30A8EdU3kD-iU5U30QT1y6U30AYkSeU3kP-fI7U3kMP9MiU3kT-eU9U30IDbO4U3kQI9EcA30IeMeU3kXR5QfM2kIH4UdU3kTZ7Y7U30MM8WeU3kPxcM7U30UB4W6U30EG3MbA30IX1QcU30EX2SeU3kHI6S4A30QpWgU30wa-gU30Q-5CeM2k_R4Y5U30IS1GiM2kzU2IfA3kHS1-4A3kDCfK8U30UH6W7U30wzbUfU30MG1K4A30A-4MaU3kzPmWeU3kAXdG5U30EbE8U30QI4SiU30YqweU3kHSlM4U30E_aY6U30EVdIaU3kXI2O4M20M7O5U3kPLkybM20UiEeU3kEC5I4M20UQ9OhU30UL4McU3kXT4SeM2E1QuYeU30UH1Y8U3kEvIeU3kzPcY6U30EScCeU30MG1QcU30U3WbM2kPWmE7M20QkO6U30IybS6U30AP7OcM2kzx1IdM2kDyhG8U30w_cW6U30AS3EdU30YqEaA30IN6yaA3kPUn-6U30YN2S6U30Ex5y8U30MJ7O5U3kUJ5ydU30QK3QaU3kPNoY4U30AA2w8U3kX6M5A30UiEbU30I_4U5U30QXeMaU30MB1I5U3kDJoQcU30UVeK4U30MO2U7M20UnwcM20YS2UeU3kPY6K6U3E1PFdw8U30ACbI6U30AM6WdU3kDMfO5A30MKeCbU30QU3YcU3k_ZkKcU30EK1ScU30AWlGaU3kXEoM5U30MYh-bM20AC1-cU30ET4QbU3kTOkydU30EOeIcU30EG8Q7M2k_-hG9U3E1wAd-4U30AsE6M20ME2O4M20UM1KcU3Y1zFhW4U30MLgy8U30QkUbU3kPMmCdU30EVdE6U30UR1-4U3kzL4w5U30MA4I7M20UW6y8U3kL_nY7U30wWmCaA3kPOlCcU3kQJ1W6U30EShQhU30IM4ydU3kzW6-dU30YqM9U3kYN2CcU3k_Afy7U30UYfG5U3kzC1KgU3kTweO5U30ER5K7U3kYO4y8U30QL5IbU3kTMg-6U30IHeScM2kwM2E9U3kzOaW5U3kzKcI7U30MxdM9U30wz1G6M20YL3EaM20MD5w9A3kzAmE9U3kEvydU30EI2E7U3Y1YD2Y5U30IZaw8U30QaQaU3kXMfw9U30IygC7U30Uy3WeU30AF2UaU3kXNmO7U3kwAnU9U3kPUnC6U3kMJ2wbU30YG3W4U30wfC5U30UJ5C8U30wC2-bU30QA3w8U3kLH3yaU30Ay8I6U30AnScU3kPCm-5U30QX4E7U3kUUhMbU3kzFhS4U30wR2G5U3kMW8y8U3kXR5-7U30EJ9yfU30UW1UdU3kXK1UcA3kHVcy6U3E1TL9y6U30YDc-7U3kzPcM4U30YHkQjU30I-2M6U30UF2-4U3kTN3MbM2kzOkG9U30An-bU30wMhIdA30U8YhU30Ux1wcU30UK2M4U3kziIaU3k_ZfI4U30EPbK8U30Qx2yhU30YA1EgU30YqMdU30YD2yeU3kTC1K4U3kTHbC8U30A3-7U30YlY6U30UCbE8A30EbKbM2E1XQdC5U30MB1Y7U30EHaOcA3kzCgW4U30wN4M8U30INbUdU30EI2OdM2E1DA6A8U30Iy1IeM2kLA4C7U3k_CeY6U30YO4I7U30My5E5U3k_S6Y9A30AzfUfU30IJ3McU3kzZc-cU30AJaKdM20Eg-eM2kwO1Q5M2kzS3-7U30MW3AbA30wO1S8U30QaGbU3kzweC7U3kYF1K7U3kYQ8yfM2kDFgObU30E_f-gU3kHHew8U30MZeIdU30wD4U9U3kPz6Q7U30wfC9A3kU_1MhU3kQuQfU3E1TWgI7U30Ux6W6U30IY8SgU30UR1KfU30MT2SaU3E1PKdw7M20IzdM9U3kHPkScU3E1YI7Q7U30IXbMeU3kDXcw9U3E1IT8U7U30Mr-dM20UU2UeU3kzYkS8U30AG9I7U30EDcCdU3kLRiI7U3kMz2U4U30IQcEbU30ID1WgU30QpIeM20EU1GdA3E1TD3MeU30Qz1wfU3kPBaC8U30EBdE6U3kHBmU7M20QChY7U30UR1EgU3kTGjM5U30QU8-7U30EW5G7U3kPN9SeU30IOdGeU30MB1KdA30US3AaU3kTHbY6U30wT6UgU30ME2W9M2kLGlA6U3kMPjGgM2k__9C8U30EW5M8U30MU4GhU3A3PNjw9M20IGhI8U30wz1MgU3kMhGiU3kTx1O4A3kL_iAcU30wV5SeU30IPfAcA30Qx2O4U30EqScU3kzJ5y5U30Yx5E6M2kX_kG6U3kzW1GaU30Ix9A8U30E_5M6U30YQ3MiU30EA1GdM20ElydU3kXQ8G6U30ED7MiU30wY1WdU30A3weU3kDFgOeU30UR6w6U30QX9wdU30A3SaM2kHNgweM2E1wKdycU30UA2YcU3kXFbw8U30ARbKdU3E1TH1AdU30IjCeA3kTNiQ6U30ITiAdA3kzU2Y7U3kMx3-aM2kLGbW7U30AB9EbM20AM1IgU30Qx2S6U3kPQk-6U30IT3IdU30MQgIaU3E1XL3Q7U3kzS3Y6U30IH4AiU3k_CjM5U30YlAaU3kYDm-5U3kHEdW7U30Ux6Y7U30EN2yaU3E1LBgK5U30AUcA6M20I_4EfU3k_CeMcA30YIc-7U3kAM1yfU3kEgUdA3E1TEaw8U30IAaWeM2k_tM7A30QO1IhU3kHMjy5U3kIUkMbU3kTS3-7U30Iw2GeM2kH4CeM2kXEjE5U3Y1AB9O8U30YK6y5U30AW1Q7M20wx2wfU3kA8YfA3E1zTaU5U30YY9AcM2E1PV5K7U30MC8G6U3kXZlS6M20UHlAgU3k_N1IfU30YgKgU3kXxkI7U3kAVjwbM20McMfA30M7E8U3Y1_L2K8U30AC1IaA30Q5MdU3Y1_BhE5U30AUcW6U3kAJ5AfM2kTF2E8U30A_1KeU3E1PN4C5U3kLS5W7U30MW8AfU3kM7IcU3k_JdW9U30EScA8U30AA2ChU3Y1HCjA9A3E1IMjSfU3k_X1UcM2kTZcEeU3kYz4U7U30EE9SfU3kPL5U6U30IA5UdU30Qx2-6U30Y1-6U3kTKhAaU3E1HI1CbU30MBgO7U3kQC2GbA3kPLaS7U30Ix9wfA30EA1UcU3kXF1AdA3kDZgEbU30UX3CfU30QXeGgU3E1PChCaU30QXeU7U30UsCgU3k_jWeU3kXTeM4U30YZgy9M2kP_7G5U30MW3M4U3k_N6M7U3kYK6W4U3kIX1S7M2E1T_1Y4M2E1z3w6U3kDZbQ6M20wVfScA3k_A5Y9U30QaG7U3Y1DC5U7U30IZ5A5U30IM4CaU3E1HjIeU3kPN4M4M2Y1XOe-5U30wP3Q8U30AC1y9U3kYlwdU30AV9A5U3kLZ9SdU30QHcE8U3Y1zy3W6U3kAw4-dU3kHNgK5U30IG7w8U3E1Ez9WdU3M2HVcGcU3kIN6O5U3kL-by8U30wMhU7U30McW9U3kPD4y6U30wz6A6U3kDzeOcU3kE-3IaU30EL8G8M2E1XHfGbU30MK9I4U3kHX6IbU3kHoQ9U30QS4W8A3Y1TI3W8M20E6Q4U3kziEbA30AAcQ7U3Y1XNhM6U3Y1AS3M6U3kMA9G7U3E1LM3Q9U3kLR8UaU30wP3S6U3M2IN1C5U30wfCcU3kIPaQaU3kDNcO6U30YQdA6U3kXShycU30U-jG6U3kzD3wbU30AnQ7U3kPHhUbM2E1wY1Q5U30IL2IaU30YY9I7U3kzRbUcU30YK6M9U30wW2I7U3k_w7YaU3kEF1YaU30QEbS7U3kzZcWaM20EycwbU30EB3G5U3kPkG6U3E1DHf-5M20A3M5M20QpIbU3kHD1E6U30YlQ7U3Y1DS2YaU30YT4K6A30A8-6U3kXZ1SaU3kXP1E5A30MG6A9U3kz-4C7M20IQcA6A3kQ5W7U3E1LxdO8U30MVbI5U3kDWaK9M2kQO1U7U3kQR2E9U30YC5M8U3kDO9W9U3E1YZ1Y5M20wVaE8U3M2_OdyaA30w_2AcU3kXA1IaA3kXA1K5A30IB2W6M2E1_Q2wbU30wE1GbU30EF1Y5M20wzbE7A3E1PQ5y6U3kHD6GbU30QTbI8U3kDHfE6U30UA2W4U30YlyaU3E1DbO8U30YO4AaU3kLU4S4U3E1_X1K5U30UF7C5M2kHH4K6M20wxcA8U3Y1zOfO9U30Q_7Y6U3kTX3A8U3kTP2I8U30QM2E8U30IJ8y6U3k_V7U9U3kLmY6M20QZ3Y4A30QaG7U3kYW5Q6U3kPCcY4A30wK3I4M2kHW4Y4U3kEI2E9M20Mw1Q6A30UWbA8U3kTW1Y6U3Y1zHbMaA3kAnM8U30Ax1Y5U30EJ9W4M2kHR9Q6U3kXbU9A30EV3E9U30IX1Y7U30MF4M5U3kPYby8U30IV2-8U3kHN1UaU3kPaybU30YS2Y6U3kLD5K9U3kYCaO5U3kYB3I5U3kH4-8U3kz_byaU30EqY9U3kYQdC8U3Y1DTeyaU30wR2ycU3E1Hw2y8A30EI2y5A30Ad-aU3kYQ8w5U3k_-cK5M20EG3ObU3kUw4W8U30wO1K5U30Q_2K4U3Y1LGb-5U30MR3MaA3E1A3KaU3kQA8E9U3kTz5M8U3kD_5-bU30IjybU3Y1TA2wbU30EDcU7U3kDz9W9U30QO1U6U30EU6S4U30ID1Y8A3kLH8Q4U30wz6O5U3kXX2M8U3E1XI7GcU30MmM7U30ME7-bU30IY3I7U3E1QH2I5U3kXO9E7U30IV2G8U3kHw7MaU3kAN3w6U3E1MO7E7U3E1HW9QaU3kEbA9U30Ux1w9U30wI4K8U3kTE5C8A30UJaC8U3kHx9M5U3E1_y1y9U3kz3E9M20YV8U7A3E1T3A8U3E1TL9KaU30YbM7M20MT2O4U3kD-3U9M20wKd-6U3kzR6-7U3Y1TE5MbA30QK3UdU30Yx5I9U30YZ1A8U3kLLbWbU3kAM1W9U30IX1U5U3kznU4M20QE1M7U3k_E3GcU30EV8C9U3kTH6G6U30Q5K4M2kMw6I8U3k_S6C6U3kUL9Q5U3kLyaw9U30QC7A8U30MJ2W7U3kDC5E7U3E1Ty3w5A3kDw3wcU30US8G8U3kDL8EbA30ME2C5U3kHS1YcU30Qz1Q4U30Y6U5U30IO8S5U3kzA2w8U30YgM4U3kDQ8Q9M20MJ2S5U30EqE6U30UP7Y7U3kDC5I7U3E1LW3M5U3kXK1ydU30EP1I5U3E1US3S7U3kYy2-6U3kQA3w8U3E1_L7w8U3kzW1S5U30A8O5U30QQ5y7U30AA2K5U3kDV8Y4U30EY4S7U3kIW4C6U3kPA3E7U3k_y6ybU30wpM5U30YC5y7U3kPY6WaU30YU1C5M2M2wuQdU3kzW1wbU30QV5U7U3E1DM5w5A30AdY5U30AdE6U30QA3-7A3kY6Y7U3kXQ3Q5M20UV4-7U3kLw6OaU30I9AbU30Ux1W5A3kLB1-9M2kIP5U7U30U3W7U3kHF5y6U3kYgw6U3kQU3I8A30ES2A7U3kDX2yaU3E1Xw3U4U3kLB1I5M20IoQ6U3Y1UI3O9A30QpA8U3Y1IV2G5A3kTH6-bU3E1YX2QaU3E1HQ2IbU3kP5CcU3kwaSaM2kwM2CaM2Y1Y6A9U3kDX2QbU3w5UP2QdU3kQaU8U3";
// Porticos supported by published descriptions and photos.
const PORTICOS: Record<string, any> = {"160":{"slab":[[-80.9,-23.62],[-75.7,-36.08],[-79.58,-37.7],[-84.77,-25.24]],"cols":[[[-83.51,-26.12],[-83.21,-26.83],[-83.91,-27.12],[-84.21,-26.42]],[[-82.21,-29.24],[-81.91,-29.94],[-82.62,-30.23],[-82.91,-29.53]],[[-80.91,-32.35],[-80.61,-33.06],[-81.32,-33.35],[-81.61,-32.65]],[[-79.61,-35.47],[-79.32,-36.17],[-80.02,-36.46],[-80.31,-35.76]]],"colH":6.4,"roofH":7.1,"peakH":8.5,"outer":[[-84.77,-25.24],[-79.58,-37.7]],"inner":[[-80.9,-23.62],[-75.7,-36.08]]},"161":{"slab":[[12.31,-2.04],[6.39,10.64],[9.66,12.17],[15.57,-0.52]],"cols":[[[14.24,0.37],[13.92,1.06],[14.61,1.38],[14.93,0.69]],[[12.76,3.54],[12.44,4.23],[13.13,4.55],[13.45,3.86]],[[11.28,6.71],[10.96,7.4],[11.65,7.72],[11.97,7.03]],[[9.8,9.88],[9.48,10.57],[10.17,10.89],[10.49,10.21]]],"colH":9.6,"roofH":10.4,"peakH":12.0,"outer":[[15.57,-0.52],[9.66,12.17]],"inner":[[12.31,-2.04],[6.39,10.64]]}};

const ORIGIN = { lat: 32.5403596, lon: -82.9033879 };
const DEFAULT_VIEW = { az: -0.6, el: 0.62, dist: 820, tx: 0, ty: 0 };

type Pt = [number, number];
type Building = {
  idx: number; pts: Pt[]; h: number; hs: string; name: string; addr: string; kind: string;
  focus: boolean; c: Pt; area: number;
  top: number; roof: string; ridge: string; eave: number; parts: Pt[][]; tenants: string[];
  note: string; conf: string; origName: string; edited: boolean;
};
type View = { az: number; el: number; dist: number; tx: number; ty: number };
type LabelAnchor = { text: string; x: number; y: number; z: number; kind: string; b?: number; ang?: number };
type Hit = { idx: number; poly: Pt[] };


// ---------- data decoding ----------
const CH = "0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ-_";
function decodePts(s: any) {
  const vals: any[] = [];
  let i = 0;
  while (i < s.length) {
    let n = 0, shift = 0;
    for (;;) {
      const c = CH.indexOf(s[i++]);
      n |= (c & 31) << shift;
      shift += 5;
      if ((c & 32) === 0) break;
    }
    vals.push((n & 1) === 0 ? n >> 1 : -((n + 1) >> 1));
  }
  const pts: any[] = [];
  let px = 0, py = 0;
  for (let k = 0; k + 1 < vals.length; k += 2) {
    px += vals[k]; py += vals[k + 1];
    pts.push([px / 10, py / 10]);
  }
  return { pts, last: vals.length ? vals[vals.length - 1] : 0, vals };
}
function decodeNum(s: any) {
  let n = 0, shift = 0, i = 0;
  for (;;) {
    const c = CH.indexOf(s[i++]);
    n |= (c & 31) << shift;
    shift += 5;
    if ((c & 32) === 0) break;
  }
  return (n & 1) === 0 ? n >> 1 : -((n + 1) >> 1);
}
function decodeTrees(s: string) {
  const vals: number[] = [];
  let i = 0;
  while (i < s.length) {
    let n = 0, shift = 0;
    for (;;) {
      const c = CH.indexOf(s[i++]);
      n |= (c & 31) << shift;
      shift += 5;
      if ((c & 32) === 0) break;
    }
    vals.push((n & 1) === 0 ? n >> 1 : -((n + 1) >> 1));
  }
  const out: any[] = [];
  let px = 0, py = 0;
  for (let k = 0; k + 3 < vals.length; k += 4) {
    px += vals[k]; py += vals[k + 1];
    out.push({ x: px / 10, y: py / 10, h: vals[k + 2] / 10, r: vals[k + 3] / 10 });
  }
  return out;
}
function centroid(pts: any) {
  let a = 0, cx = 0, cy = 0;
  for (let i = 0; i < pts.length; i++) {
    const [x1, y1] = pts[i], [x2, y2] = pts[(i + 1) % pts.length];
    const f = x1 * y2 - x2 * y1;
    a += f; cx += (x1 + x2) * f; cy += (y1 + y2) * f;
  }
  if (Math.abs(a) < 1e-6) {
    let sx = 0, sy = 0;
    for (const p of pts) { sx += p[0]; sy += p[1]; }
    return [sx / pts.length, sy / pts.length];
  }
  return [cx / (3 * a), cy / (3 * a)];
}
function polyArea(pts: any) {
  let a = 0;
  for (let i = 0; i < pts.length; i++) {
    const [x1, y1] = pts[i], [x2, y2] = pts[(i + 1) % pts.length];
    a += x1 * y2 - x2 * y1;
  }
  return Math.abs(a) / 2;
}
const KIND_LABEL = {
  courthouse: "Courthouse", townhall: "Town hall", place_of_worship: "Place of worship",
  cinema: "Cinema", shop: "Shop", prison: "Jail", school: "School", fuel: "Fuel station",
};
function loadData(pack: any) {
  const buildings = pack.bg.split(";").map((rec: any, idx: number) => {
    const bar = rec.indexOf("|");
    const geom = bar < 0 ? rec : rec.slice(0, bar);
    const pts = decodePts(geom).pts;
    const b: any = { idx, pts, h: 6.5, hs: "estimated", name: "", addr: "", kind: "", focus: false, c: centroid(pts), area: polyArea(pts), top: 0, roof: "flat", ridge: "", eave: 0, parts: [], tenants: [], note: "", conf: "", origName: "", edited: false };
    if (bar >= 0) {
      for (const a of rec.slice(bar + 1).split(",")) {
        const k = a[0], v = a.slice(1);
        if (k === "n") b.name = v;
        else if (k === "a") b.addr = v;
        else if (k === "k") b.kind = v;
        else if (k === "f") b.focus = true;
      }
    }
    const m = META[idx];
    if (m) {
      b.h = m.h;
      b.hs = m.s === "l" ? "lidar" : m.s === "g" ? "ground" : "estimated";
      b.top = m.top || m.h;
      b.roof = m.r || "flat";
      b.ridge = m.ridge || "";
      b.eave = m.eave || 0;
      b.parts = m.parts || [];
      if (m.n) b.name = m.n;
      if (m.a) b.addr = m.a;
      if (m.t) b.tenants = m.t;
      if (m.ns) b.note = m.ns;
      if (m.nc) b.conf = m.nc;
    }
    b.origName = b.name;
    return b;
  });
  const roads = pack.rg.split(";").map((rec: any) => {
    const parts = rec.split("|");
    const code = Number(parts[1]);
    return { pts: decodePts(parts[0]).pts, code, name: parts[2] || "" };
  });
  const areas = pack.ag.split(";").map((rec: any) => {
    const colon = rec.indexOf(":");
    const kind = rec.slice(0, colon);
    const rest = rec.slice(colon + 1);
    const bar = rest.indexOf("|");
    return { kind, pts: decodePts(bar < 0 ? rest : rest.slice(0, bar)).pts, name: bar < 0 ? "" : rest.slice(bar + 1) };
  });
  const streams = pack.sg.split(";").map((rec: any) => decodePts(rec).pts);
  return { buildings, roads, areas, streams, trees: decodeTrees(TREES) };
}

// ---------- geometry helpers ----------
function ribbon(pts: any, width: any) {
  // returns list of quads [p0,p1,p2,p3] for a polyline buffered by width/2, with simple joins
  const out: any[] = [];
  const hw = width / 2;
  const n = pts.length;
  if (n < 2) return out;
  const normals: any[] = [];
  for (let i = 0; i < n; i++) {
    let nx = 0, ny = 0;
    if (i > 0) {
      const dx = pts[i][0] - pts[i - 1][0], dy = pts[i][1] - pts[i - 1][1];
      const l = Math.hypot(dx, dy) || 1; nx += -dy / l; ny += dx / l;
    }
    if (i < n - 1) {
      const dx = pts[i + 1][0] - pts[i][0], dy = pts[i + 1][1] - pts[i][1];
      const l = Math.hypot(dx, dy) || 1; nx += -dy / l; ny += dx / l;
    }
    const l = Math.hypot(nx, ny) || 1;
    // miter, clamped
    let scale = 1;
    if (i > 0 && i < n - 1) {
      const dx = pts[i + 1][0] - pts[i][0], dy = pts[i + 1][1] - pts[i][1];
      const l2 = Math.hypot(dx, dy) || 1;
      const c = Math.abs((nx / l) * (-dy / l2) + (ny / l) * (dx / l2));
      scale = c > 0.35 ? 1 / c : 1 / 0.35;
    }
    normals.push([(nx / l) * hw * scale, (ny / l) * hw * scale]);
  }
  for (let i = 0; i < n - 1; i++) {
    const a = pts[i], b = pts[i + 1];
    out.push([
      [a[0] + normals[i][0], a[1] + normals[i][1]],
      [b[0] + normals[i + 1][0], b[1] + normals[i + 1][1]],
      [b[0] - normals[i + 1][0], b[1] - normals[i + 1][1]],
      [a[0] - normals[i][0], a[1] - normals[i][1]],
    ]);
  }
  return out;
}
const ROAD_WIDTH = { 0: 2.2, 1: 3.5, 3: 5, 4: 8, 5: 12 };

// ---------- renderer ----------
function createScene(data: any) {
  const roads: any[] = [];
  for (const r of data.roads) {
    const w = (ROAD_WIDTH as Record<number, number>)[r.code] ?? 5;
    for (const q of ribbon(r.pts, w)) roads.push({ q, code: r.code });
  }
  const streams: any[] = [];
  for (const s of data.streams) for (const q of ribbon(s, 3)) streams.push(q);
  return { roads, streams };
}

function makeCamera(view: any, W: any, H: any) {
  const { az, el, dist, tx, ty } = view;
  const eye = [
    tx + dist * Math.cos(el) * Math.sin(az),
    ty - dist * Math.cos(el) * Math.cos(az),
    dist * Math.sin(el),
  ];
  const f = [tx - eye[0], ty - eye[1], -eye[2]];
  const fl = Math.hypot(f[0], f[1], f[2]);
  f[0] /= fl; f[1] /= fl; f[2] /= fl;
  // right = f x up(0,0,1)
  let r = [f[1], -f[0], 0];
  const rl = Math.hypot(r[0], r[1], r[2]) || 1;
  r = [r[0] / rl, r[1] / rl, r[2] / rl];
  const u = [r[1] * f[2] - r[2] * f[1], r[2] * f[0] - r[0] * f[2], r[0] * f[1] - r[1] * f[0]];
  const fov = 40 * Math.PI / 180;
  const focal = (H / 2) / Math.tan(fov / 2);
  const near = 2;
  function toCam(x: any, y: any, z: any) {
    const dx = x - eye[0], dy = y - eye[1], dz = z - eye[2];
    return [dx * r[0] + dy * r[1] + dz * r[2], dx * u[0] + dy * u[1] + dz * u[2], dx * f[0] + dy * f[1] + dz * f[2]];
  }
  function project(x: any, y: any, z: any) {
    const c = toCam(x, y, z);
    if (c[2] <= near) return null;
    return [W / 2 + (c[0] * focal) / c[2], H / 2 - (c[1] * focal) / c[2], c[2]];
  }
  function clipNear(poly: any) {
    const out: any[] = [];
    for (let i = 0; i < poly.length; i++) {
      const a = poly[i], b = poly[(i + 1) % poly.length];
      const ain = a[2] >= near, bin = b[2] >= near;
      if (ain) out.push(a);
      if (ain !== bin) {
        const t = (near - a[2]) / (b[2] - a[2]);
        out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, near]);
      }
    }
    return out;
  }
  function projectPoly(world: any) {
    const cam = world.map((p: any) => toCam(p[0], p[1], p[2]));
    const clipped = clipNear(cam);
    if (clipped.length < 3) return null;
    return clipped.map((c) => [W / 2 + (c[0] * focal) / c[2], H / 2 - (c[1] * focal) / c[2]]);
  }
  return { eye, project, projectPoly, f };
}

function hexToRgb(h: any) {
  h = h.replace("#", "");
  if (h.length === 3) h = h.split("").map((c: string) => c + c).join("");
  return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
}
function shade(hex: any, k: any) {
  const [r, g, b] = hexToRgb(hex);
  const f = (v: number) => Math.max(0, Math.min(255, Math.round(v * k)));
  return "rgb(" + f(r) + "," + f(g) + "," + f(b) + ")";
}
function mix(a: any, b: any, t: any) {
  const A = hexToRgb(a), B = hexToRgb(b);
  const f = (i: number) => Math.round(A[i] + (B[i] - A[i]) * t);
  return "rgb(" + f(0) + "," + f(1) + "," + f(2) + ")";
}

function palette(dark: any) {
  return dark ? {
    sky0: "#1b1e24", sky1: "#262a31", ground: "#2f333a", groundEdge: "#3a3f47",
    park: "#2f4434", parking: "#3a3d44", water: "#2b4a63", stream: "#2f4d66",
    road: "#4a4e57", roadMajor: "#565b66", service: "#43474f", foot: "#3d4149", rail: "#5b5148",
    wall: "#8d857a", roof: "#b3aa9d", named: "#8f9fb3", namedRoof: "#b4c1d1",
    focus: "#d9773a", focusRoof: "#f0a060", hover: "#6f8fb8", select: "#e8c15a",
    label: "#f2f2f2", labelBg: "rgba(20,22,26,0.82)", street: "#c9ccd3", grid: "#363a42",
    tree: "#3f6a3c", trunk: "#6b5a46", brick: "#8d4e3c", brickRoof: "#b08978",
  } : {
    sky0: "#dfe8f1", sky1: "#f3f1ec", ground: "#e6e1d6", groundEdge: "#d6d0c3",
    park: "#c3d6ad", parking: "#d8d3c8", water: "#a9cbe3", stream: "#b3d1e6",
    road: "#fbfaf7", roadMajor: "#ffffff", service: "#f1eee8", foot: "#ece8e0", rail: "#8d8178",
    wall: "#cfc6b8", roof: "#ece5d9", named: "#b9c6d6", namedRoof: "#d6e0ea",
    focus: "#d9702f", focusRoof: "#f09a55", hover: "#8aa6cc", select: "#e0b23c",
    label: "#1d1d1f", labelBg: "rgba(255,255,255,0.88)", street: "#5d5a55", grid: "#dcd6ca",
    tree: "#6f9a58", trunk: "#8a7358", brick: "#b5684e", brickRoof: "#d7c2b2",
  };
}

const LANDMARK_BRICK: Record<number, boolean> = { 0: true, 160: true, 161: true, 501: true };
const LIGHT = (() => { const v = [-0.45, -0.55, 0.7]; const l = Math.hypot(...v); return v.map((x) => x / l); })();

function drawScene(ctx: any, W: any, H: any, view: any, data: any, scene: any, opts: any) {
  const P = palette(opts.dark);
  const cam = makeCamera(view, W, H);
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, P.sky0); g.addColorStop(1, P.sky1);
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);

  const path = (poly: any) => {
    ctx.beginPath();
    ctx.moveTo(poly[0][0], poly[0][1]);
    for (let i = 1; i < poly.length; i++) ctx.lineTo(poly[i][0], poly[i][1]);
    ctx.closePath();
  };
  const fillWorld = (pts3: any, color: any) => {
    const pr = cam.projectPoly(pts3);
    if (!pr) return;
    path(pr); ctx.fillStyle = color; ctx.fill();
  };

  // ground disc
  const R = 820;
  const disc: any[] = [];
  for (let i = 0; i < 72; i++) { const a = (i / 72) * Math.PI * 2; disc.push([Math.cos(a) * R, Math.sin(a) * R, -0.05]); }
  // ground side for a subtle slab
  fillWorld(disc, P.ground);

  for (const a of data.areas) {
    const col = a.kind === "park" ? P.park : a.kind === "water" ? P.water : P.parking;
    fillWorld(a.pts.map((p: any) => [p[0], p[1], 0.02]), col);
  }
  for (const q of scene.streams) fillWorld(q.map((p: any) => [p[0], p[1], 0.03]), P.stream);
  const roadColor = (code: any) => code === 5 ? P.roadMajor : code === 4 ? P.road : code === 3 ? P.service : code === 1 ? P.rail : P.foot;
  const order = [0, 3, 4, 5, 1];
  for (const code of order) {
    for (const r of scene.roads) if (r.code === code) fillWorld(r.q.map((p: any) => [p[0], p[1], code === 1 ? 0.06 : 0.04]), roadColor(code));
  }

  // buildings and trees, far to near
  const ex = cam.eye;
  const items: any[] = data.buildings.map((b: any) => ({ b, d: Math.hypot(b.c[0] - ex[0], b.c[1] - ex[1]), tree: false }));
  if (opts.trees) {
    for (const t of data.trees) items.push({ t, d: Math.hypot(t.x - ex[0], t.y - ex[1]), tree: true });
  }
  items.sort((a: any, b: any) => b.d - a.d);
  const hits: any[] = [];

  const paintPoly = (poly3: any, color: any, idx: number, stroke: any, lw: number) => {
    const pr = cam.projectPoly(poly3);
    if (!pr) return;
    path(pr); ctx.fillStyle = color; ctx.fill();
    if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.stroke(); }
    if (idx >= 0) hits.push({ idx, poly: pr });
  };

  const drawPrism = (pts: any, z0: number, z1: number, wall: string, roof: string, idx: number, edge: boolean) => {
    const n = pts.length;
    for (let i = 0; i < n; i++) {
      const a = pts[i], c = pts[(i + 1) % n];
      const dx = c[0] - a[0], dy = c[1] - a[1];
      const l = Math.hypot(dx, dy) || 1;
      const nx = dy / l, ny = -dx / l;
      const mx = (a[0] + c[0]) / 2, my = (a[1] + c[1]) / 2;
      if (nx * (ex[0] - mx) + ny * (ex[1] - my) <= 0) continue;
      const lam = Math.max(0, nx * LIGHT[0] + ny * LIGHT[1]);
      const k = 0.72 + 0.3 * lam;
      paintPoly([[a[0], a[1], z0], [c[0], c[1], z0], [c[0], c[1], z1], [a[0], a[1], z1]], shade(wall, k), idx, shade(wall, k), 0.6);
    }
    paintPoly(pts.map((p: any) => [p[0], p[1], z1]), roof, idx, shade(wall, 0.8), edge ? 1.6 : 0.7);
  };

  const drawGable = (b: any, wall: string, roof: string, edge: boolean) => {
    const pts = b.pts;
    if (pts.length !== 4) { drawPrism(pts, 0, b.h, wall, roof, b.idx, edge); return; }
    const lens = pts.map((p: any, i: number) => {
      const q = pts[(i + 1) % 4];
      return Math.hypot(q[0] - p[0], q[1] - p[1]);
    });
    // edges 0 and 2 are one pair, 1 and 3 the other
    const pair0 = (lens[0] + lens[2]) / 2;
    const pair1 = (lens[1] + lens[3]) / 2;
    const longIsPair0 = pair0 >= pair1;
    // ridge along long axis => ridge endpoints are midpoints of the short edges
    const ridgeOnLong = b.ridge !== "short";
    const endPairIs0 = ridgeOnLong ? !longIsPair0 : longIsPair0;
    const mid = (i: number) => {
      const a = pts[i], c = pts[(i + 1) % 4];
      return [(a[0] + c[0]) / 2, (a[1] + c[1]) / 2];
    };
    const eA = endPairIs0 ? 0 : 1;
    const eB = endPairIs0 ? 2 : 3;
    const r0 = mid(eA), r1 = mid(eB);
    const eave = Math.min(b.eave, b.h - 0.6);
    const ridgeH = b.h;
    drawPrism(pts, 0, eave, wall, shade(roof, 0.98), b.idx, false);
    // roof slopes: the two edges that are not the gable ends
    for (let i = 0; i < 4; i++) {
      if (i === eA || i === eB) continue;
      const a = pts[i], c = pts[(i + 1) % 4];
      // ridge segment orientation: connect ridge endpoints so the quad doesn't cross
      const d0 = Math.hypot(a[0] - r0[0], a[1] - r0[1]) + Math.hypot(c[0] - r1[0], c[1] - r1[1]);
      const d1 = Math.hypot(a[0] - r1[0], a[1] - r1[1]) + Math.hypot(c[0] - r0[0], c[1] - r0[1]);
      const ra = d0 <= d1 ? r0 : r1;
      const rc = d0 <= d1 ? r1 : r0;
      const dx = c[0] - a[0], dy = c[1] - a[1];
      const l = Math.hypot(dx, dy) || 1;
      const nx = dy / l, ny = -dx / l;
      const lam = Math.max(0.25, nx * LIGHT[0] + ny * LIGHT[1] * 0.3 + 0.55);
      paintPoly([[a[0], a[1], eave], [c[0], c[1], eave], [rc[0], rc[1], ridgeH], [ra[0], ra[1], ridgeH]], shade(roof, 0.78 + 0.28 * lam), b.idx, shade(wall, 0.75), 0.6);
    }
    for (const i of [eA, eB]) {
      const a = pts[i], c = pts[(i + 1) % 4];
      const rr = i === eA ? r0 : r1;
      const dx = c[0] - a[0], dy = c[1] - a[1];
      const l = Math.hypot(dx, dy) || 1;
      const nx = dy / l, ny = -dx / l;
      const mx = (a[0] + c[0]) / 2, my = (a[1] + c[1]) / 2;
      if (nx * (ex[0] - mx) + ny * (ex[1] - my) <= 0) continue;
      const lam = Math.max(0, nx * LIGHT[0] + ny * LIGHT[1]);
      paintPoly([[a[0], a[1], eave], [c[0], c[1], eave], [rr[0], rr[1], ridgeH]], shade(wall, 0.72 + 0.3 * lam), b.idx, shade(wall, 0.7), 0.6);
    }
  };

  const drawPortico = (spec: any, wall: string, roof: string, idx: number) => {
    for (const col of spec.cols) drawPrism(col, 0, spec.colH, "#f4f1ea", "#f4f1ea", idx, false);
    drawPrism(spec.slab, spec.colH, spec.roofH, wall, roof, idx, false);
    const o0 = spec.outer[0], o1 = spec.outer[1];
    const mx = (o0[0] + o1[0]) / 2, my = (o0[1] + o1[1]) / 2;
    paintPoly([[o0[0], o0[1], spec.roofH], [o1[0], o1[1], spec.roofH], [mx, my, spec.peakH]], "#f7f4ee", idx, "#d9d3c7", 0.7);
    // pediment returns along the sides
    const i0 = spec.inner[0], i1 = spec.inner[1];
    paintPoly([[o0[0], o0[1], spec.roofH], [i0[0], i0[1], spec.roofH], [mx, my, spec.peakH]], shade(roof, 0.92), idx, null, 0);
    paintPoly([[o1[0], o1[1], spec.roofH], [i1[0], i1[1], spec.roofH], [mx, my, spec.peakH]], shade(roof, 0.86), idx, null, 0);
  };

  const drawTree = (t: any) => {
    const crownBase = Math.max(1.6, t.h * 0.38);
    const r = t.r;
    const sides = 6;
    const ring: any[] = [];
    for (let i = 0; i < sides; i++) {
      const a = (i / sides) * Math.PI * 2 + 0.3;
      ring.push([t.x + Math.cos(a) * r, t.y + Math.sin(a) * r]);
    }
    // trunk
    const tw = 0.35;
    paintPoly([[t.x - tw, t.y, 0], [t.x + tw, t.y, 0], [t.x + tw, t.y, crownBase + 0.4], [t.x - tw, t.y, crownBase + 0.4]], P.trunk, -1, null, 0);
    for (let i = 0; i < sides; i++) {
      const a = ring[i], c = ring[(i + 1) % sides];
      const dx = c[0] - a[0], dy = c[1] - a[1];
      const l = Math.hypot(dx, dy) || 1;
      const nx = dy / l, ny = -dx / l;
      const mx = (a[0] + c[0]) / 2, my = (a[1] + c[1]) / 2;
      if (nx * (ex[0] - mx) + ny * (ex[1] - my) <= 0) continue;
      const lam = Math.max(0, nx * LIGHT[0] + ny * LIGHT[1]);
      paintPoly([[a[0], a[1], crownBase], [c[0], c[1], crownBase], [t.x, t.y, t.h]], shade(P.tree, 0.72 + 0.34 * lam), -1, null, 0);
    }
  };

  for (const item of items) {
    if (item.tree) { drawTree(item.t); continue; }
    const b = item.b;
    let wall = P.wall, roof = P.roof;
    if (b.name || (b.addr && !b.name)) { wall = P.named; roof = P.namedRoof; }
    if (b.name) { wall = P.named; roof = P.namedRoof; }
    if (LANDMARK_BRICK[b.idx]) { wall = P.brick; roof = P.brickRoof; }
    if (b.focus) { wall = P.focus; roof = P.focusRoof; }
    if (opts.selected === b.idx && !b.focus) { wall = P.select; roof = shade(P.select, 1.12); }
    else if (opts.hover === b.idx && !b.focus) { wall = P.hover; roof = shade(P.hover, 1.12); }
    if (opts.selected === b.idx && b.focus) { roof = shade(P.focusRoof, 1.08); }
    const edge = b.focus || opts.selected === b.idx;
    if (b.roof === "gable") drawGable(b, wall, roof, edge);
    else drawPrism(b.pts, 0, b.h, wall, roof, b.idx, edge);
    if (b.roof === "stepped") {
      for (const part of b.parts) drawPrism(part, b.h, b.top, wall, roof, b.idx, edge);
    }
    const port = PORTICOS[String(b.idx)];
    if (port) drawPortico(port, LANDMARK_BRICK[b.idx] ? P.brick : wall, "#f3efe6", b.idx);
  }
  return { cam, hits, P };
}

function pointInPoly(x: any, y: any, poly: any) {
  let c = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i], [xj, yj] = poly[j];
    if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) c = !c;
  }
  return c;
}
function pick(hits: any, x: any, y: any) {
  for (let i = hits.length - 1; i >= 0; i--) if (pointInPoly(x, y, hits[i].poly)) return hits[i].idx;
  return -1;
}


function labelAnchors(data: any) {
  const out: any[] = [];
  const landmarkNames = new Set(["Laurens County Courthouse", "Dublin City Hall", "Theatre Dublin", "Dublin Carnegie", "Laurens County Jail", "Johnson Street School", "First Methodist Church of Dublin"]);
  for (const b of data.buildings) {
    if (b.focus) out.push({ text: b.name, x: b.c[0], y: b.c[1], z: b.h + 2, kind: "focus", b: b.idx });
    else if (landmarkNames.has(b.name)) out.push({ text: b.name, x: b.c[0], y: b.c[1], z: b.h + 2, kind: "landmark", b: b.idx });
  }
  for (const a of data.areas) {
    if (a.name) {
      let sx = 0, sy = 0;
      for (const p of a.pts) { sx += p[0]; sy += p[1]; }
      out.push({ text: a.name, x: sx / a.pts.length, y: sy / a.pts.length, z: 0, kind: "park" });
    }
  }
  // street labels: one per street name (merged E/W or N/S variants share? keep separate), placed on the segment midpoint nearest the center, preferring longer segments
  const groups: Record<string, any[]> = {};
  for (const r of data.roads) {
    if (!r.name || r.code === 1) continue;
    (groups[r.name] = groups[r.name] || []).push(r);
  }
  const major = new Set(["East Jackson Street", "West Jackson Street", "East Madison Street", "West Madison Street", "North Franklin Street", "South Franklin Street", "Bellevue Avenue", "North Jefferson Street", "South Jefferson Street", "North Church Street", "South Church Street"]);
  for (const name of Object.keys(groups)) {
    let best = null;
    for (const r of groups[name]) {
      const p = r.pts;
      for (let i = 0; i + 1 < p.length; i++) {
        const mx = (p[i][0] + p[i + 1][0]) / 2, my = (p[i][1] + p[i + 1][1]) / 2;
        const L = Math.hypot(p[i + 1][0] - p[i][0], p[i + 1][1] - p[i][1]);
        const score = Math.hypot(mx, my) - L * 0.3;
        if (!best || score < best.score) best = { score, mx, my, ang: Math.atan2(p[i + 1][1] - p[i][1], p[i + 1][0] - p[i][0]) };
      }
    }
    if (best) out.push({ text: name, x: best.mx, y: best.my, z: 0.2, kind: major.has(name) ? "streetMajor" : "street", ang: best.ang });
  }
  return out;
}

function drawLabels(ctx: any, W: any, H: any, cam: any, labels: any, P: any, view: any, font: any, occupied: any) {
  const placed = occupied.slice();
  const order: Record<string, number> = { focus: 0, landmark: 1, park: 2, streetMajor: 3, street: 4 };
  const sorted = labels.slice().sort((a: any, b: any) => order[a.kind] - order[b.kind]);
  const overlaps = (r: any) => placed.some((q: any) => !(r.x + r.w < q.x || q.x + q.w < r.x || r.y + r.h < q.y || q.y + q.h < r.y));
  ctx.textBaseline = "middle";
  for (const L of sorted) {
    const pr = cam.project(L.x, L.y, L.z);
    if (!pr) continue;
    const [sx, sy, depth] = pr;
    if (sx < -50 || sy < -20 || sx > W + 50 || sy > H + 20) continue;
    if (L.kind === "street" && view.dist > 1100) continue;
    if (L.kind === "streetMajor" && view.dist > 1900) continue;
    if (L.kind === "street" || L.kind === "streetMajor") {
      const size = L.kind === "streetMajor" ? 12.5 : 11;
      ctx.font = (L.kind === "streetMajor" ? "600 " : "500 ") + size + "px " + font;
      const w = ctx.measureText(L.text).width;
      // try a few offsets perpendicular to the screen position
      const cands = [[0, 0], [0, -12], [0, 12], [0, -24], [0, 24]];
      let done = false;
      for (const [ox, oy] of cands) {
        const r = { x: sx + ox - w / 2 - 3, y: sy + oy - size / 2 - 2, w: w + 6, h: size + 4 };
        if (overlaps(r) || r.x < 4 || r.y < 4 || r.x + r.w > W - 4 || r.y + r.h > H - 4) continue;
        placed.push(r);
        ctx.lineWidth = 3; ctx.strokeStyle = P.labelBg; ctx.lineJoin = "round";
        ctx.strokeText(L.text, sx + ox - w / 2, sy + oy);
        ctx.fillStyle = P.street; ctx.fillText(L.text, sx + ox - w / 2, sy + oy);
        done = true; break;
      }
      continue;
    }
    const size = L.kind === "focus" ? 13.5 : 12;
    ctx.font = (L.kind === "focus" ? "700 " : "600 ") + size + "px " + font;
    const w = ctx.measureText(L.text).width;
    const padX = 7, bh = size + 9;
    const lift = L.kind === "focus" ? 26 : 18;
    const cands = [[0, -lift], [0, lift + 6], [w / 2 + 30, -lift / 2], [-(w / 2 + 30), -lift / 2], [0, -lift - 22]];
    for (const [ox, oy] of cands) {
      const bx = sx + ox - w / 2 - padX, by = sy + oy - bh / 2;
      const r = { x: bx, y: by, w: w + padX * 2, h: bh };
      if (overlaps(r) || r.x < 4 || r.y < 4 || r.x + r.w > W - 4 || r.y + r.h > H - 4) continue;
      placed.push(r);
      // leader line
      ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(sx + ox, sy + oy + (oy < 0 ? bh / 2 : -bh / 2));
      ctx.strokeStyle = L.kind === "focus" ? P.focus : P.street; ctx.lineWidth = 1.2; ctx.stroke();
      ctx.beginPath(); ctx.arc(sx, sy, 2.5, 0, Math.PI * 2); ctx.fillStyle = L.kind === "focus" ? P.focus : P.street; ctx.fill();
      const rad = bh / 2;
      ctx.beginPath();
      ctx.moveTo(bx + rad, by); ctx.arcTo(bx + r.w, by, bx + r.w, by + bh, rad); ctx.arcTo(bx + r.w, by + bh, bx, by + bh, rad);
      ctx.arcTo(bx, by + bh, bx, by, rad); ctx.arcTo(bx, by, bx + r.w, by, rad); ctx.closePath();
      ctx.fillStyle = L.kind === "focus" ? P.focus : P.labelBg; ctx.fill();
      if (L.kind !== "focus") { ctx.strokeStyle = P.street; ctx.lineWidth = 0.8; ctx.stroke(); }
      ctx.fillStyle = L.kind === "focus" ? "#ffffff" : P.label; ctx.fillText(L.text, bx + padX, by + bh / 2 + 0.5);
      break;
    }
  }
}



function drawCompass(ctx: any, W: any, H: any, cam: any, P: any, font: any) {
  const cx = W - 38, cy = 40, R = 15;
  const p0 = cam.project(0, 0, 0), p1 = cam.project(0, 60, 0);
  if (!p0 || !p1) return;
  const ang = Math.atan2(p1[1] - p0[1], p1[0] - p0[0]);
  ctx.beginPath(); ctx.arc(cx, cy, R + 8, 0, Math.PI * 2); ctx.fillStyle = P.labelBg; ctx.fill();
  ctx.save(); ctx.translate(cx, cy); ctx.rotate(ang);
  ctx.beginPath(); ctx.moveTo(R, 0); ctx.lineTo(-R * 0.6, 5.5); ctx.lineTo(-R * 0.25, 0); ctx.lineTo(-R * 0.6, -5.5); ctx.closePath();
  ctx.fillStyle = P.focus; ctx.fill();
  ctx.restore();
  ctx.font = "700 10px " + font; ctx.fillStyle = P.label; ctx.textAlign = "center"; ctx.textBaseline = "middle";
  ctx.fillText("N", cx + Math.cos(ang) * (R + 13), cy + Math.sin(ang) * (R + 13));
  ctx.textAlign = "start";
}


const KIND_TEXT: Record<string, string> = {
  courthouse: "Courthouse", townhall: "Town hall", place_of_worship: "Place of worship",
  cinema: "Cinema", shop: "Shop", prison: "Jail", school: "School", fuel: "Fuel station",
};


const EDIT_KEY = "dublin-3d-place-names-v1";
type NameEdits = Record<string, string>;

function readStoredEdits(): { edits: NameEdits; mode: "local" | "memory" } {
  try {
    const raw = window.localStorage.getItem(EDIT_KEY);
    if (!raw) return { edits: {}, mode: "local" };
    const parsed = JSON.parse(raw);
    const edits: NameEdits = {};
    const srcEdits = parsed && typeof parsed === "object" ? (parsed.edits && typeof parsed.edits === "object" ? parsed.edits : parsed) : {};
    for (const k of Object.keys(srcEdits)) {
      if (typeof srcEdits[k] === "string") edits[k] = srcEdits[k];
    }
    return { edits, mode: "local" };
  } catch {
    return { edits: {}, mode: "memory" };
  }
}

function writeStoredEdits(edits: NameEdits): "local" | "memory" {
  try {
    window.localStorage.setItem(EDIT_KEY, JSON.stringify({ version: 1, edits }));
    return "local";
  } catch {
    return "memory";
  }
}

function applyEdits(buildings: Building[], edits: NameEdits) {
  for (const b of buildings) {
    const k = String(b.idx);
    if (Object.prototype.hasOwnProperty.call(edits, k)) {
      b.name = edits[k];
      b.edited = b.name !== b.origName;
    } else {
      b.name = b.origName;
      b.edited = false;
    }
  }
}

function heightNote(b: Building): string {
  if (b.hs === "lidar") {
    if (b.roof === "stepped") return b.top.toFixed(1) + " m at the upper roof, " + b.h.toFixed(1) + " m at the lower roof, measured from USGS 3DEP lidar";
    if (b.roof === "gable") return b.h.toFixed(1) + " m at the ridge, about " + b.eave.toFixed(1) + " m at the eaves, measured from USGS 3DEP lidar";
    return b.h.toFixed(1) + " m, measured from USGS 3DEP lidar (upper roof surface above nearby ground)";
  }
  if (b.hs === "ground") return b.h.toFixed(1) + " m, estimated: the 2018 lidar shows no raised structure on this footprint";
  return b.h.toFixed(1) + " m, estimated: lidar returns here are tree canopy, so the roof could not be measured";
}
function roofNote(b: Building): string {
  if (b.roof === "stepped") return "Stepped roof, two flat levels seen in the lidar";
  if (b.roof === "gable") return "Pitched roof, inferred from the lidar height pattern";
  return "";
}

export default function App() {
  const theme = useGrokTheme();
  const dark = theme.kind === "dark";
  const font = theme.font.family;
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const data = useMemo(() => loadData(PACK) as { buildings: Building[]; roads: { pts: Pt[]; code: number; name: string }[]; areas: { kind: string; pts: Pt[]; name: string }[]; streams: Pt[][]; trees: any[] }, []);
  const scene = useMemo(() => createScene(data), [data]);
  const labels = useMemo(() => labelAnchors(data) as LabelAnchor[], [data]);
  const viewRef = useRef<View>({ ...DEFAULT_VIEW });
  const hitsRef = useRef<Hit[]>([]);
  const hoverRef = useRef<number>(-1);
  const selectedRef = useRef<number>(-1);
  const rafRef = useRef<number>(0);
  const pointers = useRef<Map<number, { x: number; y: number }>>(new Map());
  const drag = useRef<{ x: number; y: number; moved: number; button: number; shift: boolean; pinchDist: number; pinchMid: Pt } | null>(null);
  const [hover, setHover] = useState<number>(-1);
  const [selected, setSelected] = useState<number>(-1);
  const [treesOn, setTreesOn] = useState<boolean>(true);
  const [tip, setTip] = useState<{ x: number; y: number } | null>(null);
  const [size, setSize] = useState<{ w: number; h: number }>({ w: 0, h: 0 });
  const [edits, setEdits] = useState<NameEdits>({});
  const [storeMode, setStoreMode] = useState<"local" | "memory" | "unknown">("unknown");
  const [editing, setEditing] = useState<boolean>(false);
  const [draft, setDraft] = useState<string>("");
  const [editMsg, setEditMsg] = useState<string>("");
  const fileRef = useRef<HTMLInputElement>(null);
  const [editTick, setEditTick] = useState<number>(0);

  const draw = useCallback(() => {
    const cv = canvasRef.current, wrap = wrapRef.current;
    if (!cv || !wrap) return;
    const W = wrap.clientWidth, H = wrap.clientHeight;
    if (W === 0 || H === 0) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    if (cv.width !== Math.round(W * dpr) || cv.height !== Math.round(H * dpr)) {
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    }
    const ctx = cv.getContext("2d");
    if (!ctx) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const view = viewRef.current;
    const res = drawScene(ctx, W, H, view, data, scene, { dark, hover: hoverRef.current, selected: selectedRef.current, trees: treesOn });
    hitsRef.current = res.hits as Hit[];
    drawLabels(ctx, W, H, res.cam, labels, res.P, view, font, []);
    drawCompass(ctx, W, H, res.cam, res.P, font);
  }, [data, scene, labels, dark, font, treesOn]);

  const requestDraw = useCallback(() => {
    if (rafRef.current) return;
    rafRef.current = requestAnimationFrame(() => { rafRef.current = 0; draw(); });
  }, [draw]);

  useEffect(() => {
    const wrap = wrapRef.current;
    if (!wrap) return;
    const ro = new ResizeObserver(() => {
      setSize({ w: wrap.clientWidth, h: wrap.clientHeight });
      requestDraw();
    });
    ro.observe(wrap);
    setSize({ w: wrap.clientWidth, h: wrap.clientHeight });
    requestDraw();
    return () => ro.disconnect();
  }, [requestDraw]);

  useEffect(() => { requestDraw(); }, [requestDraw, hover, selected, dark, editTick]);

  useEffect(() => {
    const stored = readStoredEdits();
    setEdits(stored.edits);
    setStoreMode(stored.mode);
    setEditTick((n) => n + 1);
  }, []);

  // wheel zoom (non-passive so the page doesn't scroll)
  useEffect(() => {
    const cv = canvasRef.current;
    if (!cv) return;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const v = viewRef.current;
      const k = Math.exp(e.deltaY * 0.0012);
      v.dist = Math.max(120, Math.min(3200, v.dist * k));
      requestDraw();
    };
    cv.addEventListener("wheel", onWheel, { passive: false });
    return () => cv.removeEventListener("wheel", onWheel);
  }, [requestDraw]);

  const localXY = (e: ReactPointerEvent<HTMLCanvasElement>): Pt => {
    const r = e.currentTarget.getBoundingClientRect();
    return [e.clientX - r.left, e.clientY - r.top];
  };

  const onPointerDown = (e: ReactPointerEvent<HTMLCanvasElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    const [x, y] = localXY(e);
    pointers.current.set(e.pointerId, { x, y });
    if (pointers.current.size === 1) {
      drag.current = { x, y, moved: 0, button: e.button, shift: e.shiftKey, pinchDist: 0, pinchMid: [x, y] };
    } else if (pointers.current.size === 2) {
      const pts = Array.from(pointers.current.values());
      const d = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
      drag.current = { x, y, moved: 10, button: 0, shift: false, pinchDist: d, pinchMid: [(pts[0].x + pts[1].x) / 2, (pts[0].y + pts[1].y) / 2] };
    }
  };

  const panBy = (dx: number, dy: number) => {
    const v = viewRef.current;
    const wrap = wrapRef.current;
    const H = wrap ? wrap.clientHeight : 700;
    const focal = (H / 2) / Math.tan((40 * Math.PI / 180) / 2);
    const mpp = v.dist / focal; // meters per pixel at the target, approx
    // screen right in world: (cos az, sin az); screen up on ground: (-sin az, cos az) scaled by sin(el)
    const rx = Math.cos(v.az), ry = Math.sin(v.az);
    const ux = -Math.sin(v.az), uy = Math.cos(v.az);
    const upScale = 1 / Math.max(0.25, Math.sin(v.el));
    v.tx += (-dx * rx + dy * ux * upScale) * mpp;
    v.ty += (-dx * ry + dy * uy * upScale) * mpp;
    const lim = 900;
    v.tx = Math.max(-lim, Math.min(lim, v.tx));
    v.ty = Math.max(-lim, Math.min(lim, v.ty));
  };

  const onPointerMove = (e: ReactPointerEvent<HTMLCanvasElement>) => {
    const [x, y] = localXY(e);
    if (!pointers.current.has(e.pointerId)) {
      // hover
      if (e.pointerType === "mouse") {
        const idx = pick(hitsRef.current, x, y);
        if (idx !== hoverRef.current) { hoverRef.current = idx; setHover(idx); }
        setTip(idx >= 0 ? { x, y } : null);
        if (idx >= 0 && tip) setTip({ x, y });
      }
      return;
    }
    pointers.current.set(e.pointerId, { x, y });
    const d = drag.current;
    if (!d) return;
    const v = viewRef.current;
    if (pointers.current.size === 2) {
      const pts = Array.from(pointers.current.values());
      const nd = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
      const mid: Pt = [(pts[0].x + pts[1].x) / 2, (pts[0].y + pts[1].y) / 2];
      if (d.pinchDist > 0) v.dist = Math.max(120, Math.min(3200, v.dist * (d.pinchDist / nd)));
      panBy(mid[0] - d.pinchMid[0], mid[1] - d.pinchMid[1]);
      d.pinchDist = nd; d.pinchMid = mid;
      requestDraw();
      return;
    }
    const dx = x - d.x, dy = y - d.y;
    d.moved += Math.abs(dx) + Math.abs(dy);
    d.x = x; d.y = y;
    const pan = d.button === 2 || d.button === 1 || d.shift;
    if (pan) panBy(dx, dy);
    else {
      v.az -= dx * 0.006;
      v.el = Math.max(0.12, Math.min(1.52, v.el + dy * 0.005));
    }
    if (tip) setTip(null);
    requestDraw();
  };

  const endPointer = (e: ReactPointerEvent<HTMLCanvasElement>) => {
    const [x, y] = localXY(e);
    const d = drag.current;
    const wasSingle = pointers.current.size === 1;
    pointers.current.delete(e.pointerId);
    if (wasSingle && d && d.moved < 5 && d.button === 0) {
      const idx = pick(hitsRef.current, x, y);
      selectedRef.current = idx;
      setSelected(idx);
      if (e.pointerType !== "mouse") setTip(null);
    }
    if (pointers.current.size === 0) drag.current = null;
  };

  const onPointerLeave = () => {
    if (hoverRef.current !== -1) { hoverRef.current = -1; setHover(-1); }
    setTip(null);
  };

  const setView = (patch: Partial<View>) => {
    viewRef.current = { ...viewRef.current, ...patch };
    requestDraw();
  };
  const zoom = (k: number) => {
    const v = viewRef.current;
    v.dist = Math.max(120, Math.min(3200, v.dist * k));
    requestDraw();
  };

  const flyTo = (b: Building) => {
    selectedRef.current = b.idx;
    setSelected(b.idx);
    viewRef.current = { ...viewRef.current, tx: b.c[0], ty: b.c[1], dist: Math.min(viewRef.current.dist, 520) };
    requestDraw();
  };

  const stats = useMemo(() => {
    const total = data.buildings.length;
    const measured = data.buildings.filter((b) => b.hs === "lidar").length;
    const estimated = total - measured;
    const ground = data.buildings.filter((b) => b.hs === "ground").length;
    const named = data.buildings.filter((b) => b.name).length;
    const addressed = data.buildings.filter((b) => b.addr).length;
    const labeled = data.buildings.filter((b) => b.name || b.addr).length;
    const stepped = data.buildings.filter((b) => b.roof === "stepped").length;
    const gable = data.buildings.filter((b) => b.roof === "gable").length;
    return { total, measured, estimated, ground, named, addressed, labeled, stepped, gable, trees: data.trees.length };
  }, [data]);

  const saveEdits = (next: NameEdits) => {
    setEdits(next);
    setStoreMode(writeStoredEdits(next));
    setEditTick((n) => n + 1);
    requestDraw();
  };

  const startEdit = () => {
    if (!sel) return;
    setDraft(sel.name || "");
    setEditing(true);
    setEditMsg("");
  };

  const commitEdit = () => {
    if (!sel) return;
    const name = draft.trim();
    const next = { ...edits };
    if (!name || name === sel.origName) delete next[String(sel.idx)];
    else next[String(sel.idx)] = name;
    saveEdits(next);
    setEditing(false);
    setEditMsg(name && name !== sel.origName ? "Saved on this browser." : "Restored the original name.");
  };

  const resetOne = () => {
    if (!sel) return;
    const next = { ...edits };
    delete next[String(sel.idx)];
    saveEdits(next);
    setEditing(false);
    setEditMsg("Restored the original name.");
  };

  const exportEdits = () => {
    const payload = JSON.stringify({ version: 1, map: "Downtown Dublin, GA in 3D", edits }, null, 2);
    const blob = new Blob([payload], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "dublin-place-names.json";
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    setEditMsg("Downloaded dublin-place-names.json.");
  };

  const importEdits = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files && e.target.files[0];
    e.target.value = "";
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result || ""));
        const incoming = parsed && typeof parsed === "object" && parsed.edits && typeof parsed.edits === "object" ? parsed.edits : parsed;
        if (!incoming || typeof incoming !== "object") throw new Error("bad");
        const next: NameEdits = { ...edits };
        let n = 0;
        for (const k of Object.keys(incoming)) {
          if (!/^\d+$/.test(k)) continue;
          const idx = Number(k);
          if (idx < 0 || idx >= data.buildings.length) continue;
          if (typeof incoming[k] !== "string") continue;
          const name = incoming[k].trim();
          if (!name) delete next[k];
          else next[k] = name;
          n++;
        }
        saveEdits(next);
        setEditMsg("Imported " + n + " edited name" + (n === 1 ? "" : "s") + ".");
      } catch {
        setEditMsg("That file is not a place-name export from this map.");
      }
    };
    reader.readAsText(file);
  };

  const landmarks = useMemo(() => {
    const names = ["J. Roy Rowland U.S. Courthouse", "Laurens County Courthouse", "Laurens County Jail", "Dublin City Hall", "Theatre Dublin", "Dublin Carnegie"];
    return names.map((n) => data.buildings.find((b) => b.origName === n)).filter((b): b is Building => !!b);
  }, [data]);

  applyEdits(data.buildings, edits);
  const sel = selected >= 0 ? data.buildings[selected] : null;
  const hov = hover >= 0 ? data.buildings[hover] : null;
  const narrow = size.w > 0 && size.w < 640;

  const panel: CSSProperties = {
    background: theme.bg.elevated, color: theme.text.primary, border: "1px solid " + theme.border.default,
    borderRadius: theme.radius.lg, fontFamily: font,
  };
  const btn: CSSProperties = {
    ...panel, borderRadius: theme.radius.md, padding: "5px 10px", fontSize: 13, cursor: "pointer", lineHeight: "18px",
  };

  return (
    <div style={{ fontFamily: font, color: theme.text.primary, background: theme.bg.base, display: "flex", flexDirection: "column", gap: 10, padding: narrow ? 8 : 4 }}>
      <div style={{ display: "flex", flexWrap: "wrap", alignItems: "baseline", justifyContent: "space-between", gap: 8 }}>
        <div>
          <div style={{ fontSize: narrow ? 20 : 24, fontWeight: 700, lineHeight: 1.25 }}>Downtown Dublin, Georgia in 3D</div>
          <div style={{ fontSize: 14, color: theme.text.secondary }}>
            About 750 m around the J. Roy Rowland U.S. Courthouse, 100 N Franklin St, Dublin, GA 31021
          </div>
        </div>
        <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
          <button type="button" style={btn} onClick={() => setView({ ...DEFAULT_VIEW })}>Reset view</button>
          <button type="button" style={btn} onClick={() => setView({ el: 1.5 })}>Top-down</button>
          <button type="button" style={btn} onClick={() => setTreesOn((v) => !v)}>{treesOn ? "Hide trees" : "Show trees"}</button>
          <button type="button" style={btn} onClick={() => zoom(0.8)} aria-label="Zoom in">+</button>
          <button type="button" style={btn} onClick={() => zoom(1.25)} aria-label="Zoom out">−</button>
        </div>
      </div>

      <div ref={wrapRef} style={{ position: "relative", width: "100%", height: narrow ? 460 : 640, borderRadius: theme.radius.xl, overflow: "hidden", border: "1px solid " + theme.border.default }}>
        <canvas
          ref={canvasRef}
          style={{ width: "100%", height: "100%", display: "block", touchAction: "none", cursor: hover >= 0 ? "pointer" : "grab" }}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={endPointer}
          onPointerCancel={endPointer}
          onPointerLeave={onPointerLeave}
          onContextMenu={(e) => e.preventDefault()}
        />
        {hov && tip && !narrow ? (
          <div style={{ ...panel, position: "absolute", left: Math.min(tip.x + 14, Math.max(0, size.w - 250)), top: tip.y + 16, padding: "6px 10px", pointerEvents: "none", maxWidth: 240, fontSize: 13 }}>
            <div style={{ fontWeight: 600 }}>{hov.name || "Unnamed building"}{hov.edited ? " · edited" : ""}</div>
            {hov.addr ? <div style={{ color: theme.text.secondary }}>{hov.addr}</div> : null}
            <div style={{ color: theme.text.secondary }}>{(hov.top || hov.h).toFixed(1)} m tall{hov.hs === "lidar" ? " (lidar)" : " (estimated)"}</div>
          </div>
        ) : null}
        <div style={{ position: "absolute", left: 10, bottom: 10, fontSize: 12, color: theme.text.secondary, background: dark ? "rgba(20,22,26,0.75)" : "rgba(255,255,255,0.8)", padding: "3px 8px", borderRadius: theme.radius.md, pointerEvents: "none" }}>
          {narrow ? "Drag to orbit · Pinch to zoom · Two fingers to pan · Tap a building" : "Drag to orbit · Right-drag or Shift-drag to pan · Scroll to zoom · Click a building"}
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: narrow ? "1fr" : "1.1fr 1fr", gap: 12 }}>
        <div style={{ ...panel, padding: "12px 14px", minHeight: 120 }}>
          {sel ? (
            <div>
              <div style={{ display: "flex", justifyContent: "space-between", gap: 8, alignItems: "baseline" }}>
                <div style={{ fontSize: 17, fontWeight: 700 }}>
                  {sel.name || "Unnamed building"}
                  {sel.edited ? <span style={{ marginLeft: 8, fontSize: 12, fontWeight: 600, color: theme.text.secondary }}>edited</span> : null}
                </div>
                <button type="button" style={{ ...btn, padding: "2px 8px" }} onClick={() => { selectedRef.current = -1; setSelected(-1); }}>Clear</button>
              </div>
              <div style={{ fontSize: 14, color: theme.text.secondary, marginTop: 4, display: "grid", gap: 2 }}>
                {sel.addr ? <div>Address: {sel.addr}</div> : null}
                {sel.kind && KIND_TEXT[sel.kind] ? <div>Type: {KIND_TEXT[sel.kind]}</div> : null}
                <div>Height: {heightNote(sel)}</div>
                {roofNote(sel) ? <div>{roofNote(sel)}</div> : null}
                {sel.tenants && sel.tenants.length ? <div>Also listed here: {sel.tenants.join(", ")}</div> : null}
                {sel.note ? <div>Name source: {sel.note}</div> : null}
                {sel.conf ? <div>Confidence: {sel.conf}</div> : null}
                {sel.edited ? <div>Original name: {sel.origName || "unnamed"}</div> : null}
                <div>Footprint: about {Math.round(sel.area).toLocaleString("en-US")} m²</div>
                {!sel.name && !sel.addr ? <div>No name or address was matched to this building.</div> : null}
              </div>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginTop: 10, alignItems: "center" }}>
                {!editing ? (
                  <button type="button" style={{ ...btn, padding: "3px 9px", fontSize: 12.5 }} onClick={startEdit}>{sel.name ? "Edit name" : "Add name"}</button>
                ) : null}
                {sel.edited && !editing ? (
                  <button type="button" style={{ ...btn, padding: "3px 9px", fontSize: 12.5 }} onClick={resetOne}>Reset to original</button>
                ) : null}
              </div>
              {editing ? (
                <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginTop: 8, alignItems: "center" }}>
                  <input
                    value={draft}
                    aria-label="Place name"
                    onChange={(e: ChangeEvent<HTMLInputElement>) => setDraft(e.target.value)}
                    onKeyDown={(e: { key: string; preventDefault: () => void }) => { if (e.key === "Enter") { e.preventDefault(); commitEdit(); } if (e.key === "Escape") setEditing(false); }}
                    style={{ ...panel, padding: "5px 8px", fontSize: 14, minWidth: 180, flex: "1 1 180px", color: theme.text.primary, background: theme.bg.base }}
                  />
                  <button type="button" style={{ ...btn, padding: "3px 9px", fontSize: 12.5 }} onClick={commitEdit}>Save</button>
                  <button type="button" style={{ ...btn, padding: "3px 9px", fontSize: 12.5 }} onClick={() => setEditing(false)}>Cancel</button>
                </div>
              ) : null}
            </div>
          ) : (
            <div>
              <div style={{ fontSize: 15, fontWeight: 600 }}>Buildings</div>
              <div style={{ fontSize: 14, color: theme.text.secondary, marginTop: 4 }}>
                Click or tap a building to see its name and address where one was matched, plus its height, roof, and footprint.
              </div>
            </div>
          )}
          <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginTop: 10, alignItems: "center" }}>
            <button type="button" style={{ ...btn, padding: "3px 9px", fontSize: 12.5 }} onClick={exportEdits}>Export edited names</button>
            <button type="button" style={{ ...btn, padding: "3px 9px", fontSize: 12.5 }} onClick={() => fileRef.current && fileRef.current.click()}>Import edited names</button>
            <input ref={fileRef} type="file" accept="application/json,.json" onChange={importEdits} style={{ display: "none" }} />
          </div>
          <div style={{ fontSize: 12.5, color: theme.text.secondary, marginTop: 6 }}>
            {storeMode === "memory"
              ? "This browser did not allow saved storage, so edited names last only until the page is closed. Export them to keep a copy."
              : "Edited names are saved in this browser only. Other people opening the map do not see them. Export a JSON file to keep or move your edits."}
            {editMsg ? " " + editMsg : ""}
          </div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginTop: 10 }}>
            {landmarks.map((b) => (
              <button key={b.idx} type="button" style={{ ...btn, padding: "3px 9px", fontSize: 12.5 }} onClick={() => flyTo(b)}>{b.name}</button>
            ))}
          </div>
        </div>
        <div style={{ ...panel, padding: "12px 14px" }}>
          <div style={{ fontSize: 15, fontWeight: 600 }}>Legend</div>
          <div style={{ display: "grid", gap: 5, marginTop: 6, fontSize: 13.5 }}>
            {[
              { c: dark ? "#d9773a" : "#d9702f", t: "J. Roy Rowland U.S. Courthouse" },
              { c: dark ? "#b4c1d1" : "#b9c6d6", t: "Buildings with a name or address (" + stats.labeled + ")" },
              { c: dark ? "#8d4e3c" : "#b5684e", t: "Brick landmarks" },
              { c: dark ? "#3f6a3c" : "#6f9a58", t: "Trees from lidar (" + stats.trees + ")" },
              { c: dark ? "#b3aa9d" : "#cfc6b8", t: "Other buildings" },
              { c: dark ? "#e0b23c" : "#e0b23c", t: "Selected building" },
              { c: dark ? "#565b66" : "#ffffff", t: "Streets (rail lines in brown)" },
              { c: dark ? "#2f4434" : "#c3d6ad", t: "Stubbs Park" },
            ].map((row) => (
              <div key={row.t} style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <span style={{ width: 14, height: 14, borderRadius: 3, background: row.c, border: "1px solid " + theme.border.strong, display: "inline-block", flex: "0 0 auto" }} />
                <span>{row.t}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div style={{ fontSize: 12.5, color: theme.text.tertiary, lineHeight: 1.5 }}>
        Map data © OpenStreetMap contributors (ODbL), extracted Jan 1, 2027: {stats.total} building footprints and the street network within about 750 m of the courthouse.
        Building heights are measured from USGS 3DEP lidar (GA Statewide 2018): the 90th-percentile roof elevation inside each footprint, minus the median ground elevation just outside it.
        {" "}{stats.measured} of {stats.total} buildings ({Math.round(100 * stats.measured / stats.total)}%) have lidar-measured heights; {stats.estimated} are estimated, including {stats.ground} footprints where the 2018 lidar shows no raised structure.
        {" "}{stats.stepped} buildings are drawn with two roof levels and {stats.gable} with a pitched roof, both inferred from lidar. The county courthouse and the federal courthouse have porticos based on published descriptions and photos; neither has a dome.
        Names and addresses come from OpenStreetMap, Overture Maps places located inside a footprint, the Downtown Dublin directory, and Google Maps: {stats.named} buildings have a name and {stats.addressed} have an address. Select a building to see the source and confidence for its name.
        Trees are canopy tops at least 7 m tall detected in the same lidar.
        Sources: © OpenStreetMap contributors; USGS 3D Elevation Program lidar; Overture Maps Foundation places (including Meta and Microsoft sources).
      </div>
    </div>
  );
}
